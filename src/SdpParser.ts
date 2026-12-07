import * as t from './types';
import { Ast, Parser, Trace } from '@ldthomas/apg-esm';
import Grammar from './sdp-grammar.js';
import {
  initParserData,
  initAstData,
  countLineEndings,
  countEventTypes,
  normalizeInput,
  findSdpFieldName,
} from './utilities.js';
import pcb from './parser-callbacks.js';
import acb from './ast-callbacks.js';

/**
 * Reusable SDP parser.
 *
 * Parses Session Description Protocol (SDP) according to RFC 8866.
 *
 * Constructing a parser initializes its grammar, parser callbacks, and AST callbacks.
 * The same instance can be used to parse multiple SDP inputs.
 */
export class SdpParser {
  private parser: Parser | undefined;
  private ast: Ast | undefined;
  private trace: Trace | undefined = undefined;
  private initError: string | undefined;
  private config: t.ParserConfiguration = {
    strict: false,
    field: false,
    trace: false,
  };

  /**
   * Creates an SDP parser.
   *
   * @param config - Optional parser configuration. Values that are omitted retain
   * their default values.
   *
   *   - `config.strict`: If true, enforces strict adherence to RFC 8866.
   *     If false (default), relaxes many constraints.
   *   - `config.field`: If true, parses only a single SDP field.
   *     If false (default), parses the full session description.
   *   - `config.trace`: If true, displays a trace of the parse tree to the console.
   *     If false (default), no trace is generated.
   *
   * @remarks
   * Initialization errors are retained by the instance and returned by `parse()`
   * so that callers receive a result instead of an exception during construction.
   */
  public constructor(config?: Partial<t.ParserConfiguration>) {
    try {
      this.config = { ...this.config, ...(config ?? {}) };
      const grammar = new Grammar();
      this.parser = new Parser(grammar);
      this.ast = new Ast(grammar);
      this.parser.setAst(this.ast);
      this.trace = this.config.trace ? new Trace() : undefined;
      for (const [ruleName, callback] of Object.entries(pcb)) {
        this.parser.setCallback(ruleName, callback);
      }
      for (const [ruleName, callback] of Object.entries(acb)) {
        this.ast.setCallback(ruleName, callback);
      }
    } catch (e: unknown) {
      this.initError = e instanceof Error ? e.message : String(e);
      this.parser = undefined;
      this.ast = undefined;
    }
  }

  /**
   * Parses an SDP session description or an individual SDP field.
   *
   * @param sdpInput - SDP text or input bytes to parse. May be:
   *
   *  - `string`
   *  - `Uint8Array`
   *  - `Uint16Array`
   *  - `Uint32Array`
   *  - `number[]` (integer byte values 0-255)
   *
   * @returns A parser result
   *
   *  - `result.summary` - summary of the parse
   *  - `result.events` (optional) an array of event objects, if any
   *  - `result.sdp` - the session description object
   *  - `result.error` - (optional) the error message if an exception was thrown
   *
   */
  public parse(sdpInput: t.ParserInput): t.SdpParserResult {
    if (!this.parser || !this.ast) {
      return {
        error: this.initError ?? 'SdpParser is not initialized',
      };
    }

    try {
      // outer try block for setup errors
      /****************** VALIDATE CONNECTION FIELDS FUNCTION ****************/
      function validateFields(): boolean {
        // only connection field needs validation
        if (adata.sdp.c) {
          return true;
        }
        if (adata.sdp.media) {
          for (const media of adata.sdp.media) {
            if (!(media.c && media.c.length > 0)) {
              return false;
            }
          }
        }
        return true;
      }

      /****************** PARSER RESULT FUNCTION *****************************/
      function returnParserResult(): t.SdpParserResult {
        const events = pdata.log.events();
        const eventTypes = countEventTypes(events);
        const summaryBlock = {} as t.SummaryBlock;
        summaryBlock.valid = eventTypes.fatals + eventTypes.errors ? 'NO' : 'YES';
        const severityCounts: Record<t.Severity, number> = {
          fatal: eventTypes.fatals,
          error: eventTypes.errors,
          warning: eventTypes.warnings,
          notice: eventTypes.notices,
          info: eventTypes.infos,
        };
        const summaryEvents = Object.fromEntries(
          (Object.entries(severityCounts) as [t.Severity, number][]).filter(
            ([, count]) => count > 0,
          ),
        ) as t.SummaryEventCounts;
        if (Object.keys(summaryEvents).length > 0) {
          summaryBlock.events = summaryEvents;
        }
        summaryBlock.characters = input.length;
        summaryBlock.lines = lineEndings;
        const parserResult = {} as t.SdpParserResult;
        parserResult.summary = summaryBlock;
        if (events.length > 0) {
          parserResult.events = events;
        }
        parserResult.sdp = adata.sdp;
        const duration = performance.now() - start;
        parserResult.summary.durationMs = Number(duration.toFixed(2));
        return parserResult;
      }
      /****************** PARSING SETUP **************************************/
      const start = performance.now();
      const input = normalizeInput(sdpInput);
      const pdata = initParserData(input, this.config);
      const adata = initAstData(pdata);
      const lineEndings = countLineEndings(input);
      if (pdata.config.trace && this.trace) {
        this.parser.setTrace(this.trace);
      }
      try {
        // inner try block for parsing errors
        /****************** PARSE MESSAGE **************************************/
        const startField = this.config.field
          ? findSdpFieldName(String.fromCharCode(input[0]))
          : 'session-description';
        if (!startField) {
          const loc = pdata.lineMap(0);
          pdata.log.fatal(
            'configuration',
            `config.field: true, invalid field: ${this.config.field}`,
            loc,
          );
          return returnParserResult();
        }
        // parse the input
        const result = this.parser.parse(startField, input, pdata);
        if (pdata.config.trace && this.trace) {
          console.log(this.trace.display());
        }
        // translate the AST
        this.ast.translate(adata);
        if (result.success) {
          if (!this.config.field && !validateFields()) {
            const loc = pdata.lineMap(0);
            const logger = this.config.strict ? pdata.log.fatal : pdata.log.error;
            logger('connection-fields', 'missing connection field(s)', loc, {
              rule: '\xA75.7. Connection Information. c= either at session level or all media descriptions',
            });
          }
        } else {
          const index = Math.min(input.length - 1, result.maxMatched);
          const loc = pdata.lineMap(index);
          pdata.log.fatal(`${startField}`, `parsing syntax error`, loc);
        }
        return returnParserResult();
      } catch (e) {
        const ret = returnParserResult();
        ret.error = `PARSING EXCEPTION: ${e instanceof Error ? e.stack : String(e)}`;
        return ret;
      }
    } catch (e: unknown) {
      const error = `SETUP EXCEPTION: ${e instanceof Error ? e.stack : String(e)}`;
      return { error };
    }
  }
}

/**
 * Parses an SDP input with a newly created parser instance.
 *
 * @param sdpbody - SDP text or input bytes to parse.
 * @param config - Optional full or partial parser configuration.
 *
 * @returns A parser result containing a summary, optional diagnostic events,
 * the parsed SDP body, and an optional error message.
 *
 * @example
 * ```typescript
 * let input = 'v=0\r\n'
 * input += 'o=- 0 0 IN IP4 127.0.0.1\r\n';
 * input += 's=session name\r\n;
 * input += 't=0 0\r\n;
 * const result = sdpParser(input);
 * ```
 */
export function sdpParser(
  sdpbody: t.ParserInput,
  config?: t.ParserConfiguration,
): t.SdpParserResult {
  const parser = new SdpParser(config);
  return parser.parse(sdpbody);
}

export default SdpParser;
