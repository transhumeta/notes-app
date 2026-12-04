// Shim for @joplin/utils/Logger, written for notes-app. Implements only the
// parts the editor package and its tests use: Logger.create(), the log
// methods, addTarget(Console), setLevel() and initializeGlobalLogger().

export enum LogLevel {
	None = 0,
	Error = 10,
	Warn = 20,
	Info = 30,
	Debug = 40,
}

export enum TargetType {
	Database = 'database',
	File = 'file',
	Console = 'console',
}

type ConsoleMethod = 'error' | 'warn' | 'info' | 'debug';

export default class Logger {
	private static globalLogger_: Logger | null = null;

	private level_ = LogLevel.Info;
	private hasConsoleTarget_ = false;

	public constructor(private readonly prefix_ = '') {}

	// Returns a logger that sends its messages, tagged with `prefix`, through
	// the global logger. Before a global logger is set, Warn and Error go to
	// the console.
	public static create(prefix: string): Logger {
		return new Logger(prefix);
	}

	public static initializeGlobalLogger(logger: Logger) {
		Logger.globalLogger_ = logger;
	}

	public addTarget(type: TargetType) {
		if (type === TargetType.Console) this.hasConsoleTarget_ = true;
		return this;
	}

	public setLevel(level: LogLevel) {
		this.level_ = level;
		return this;
	}

	public get level() {
		return this.level_;
	}

	private write_(level: LogLevel, method: ConsoleMethod, args: unknown[]) {
		const global = Logger.globalLogger_;
		const sink = this.hasConsoleTarget_ ? this : global;
		const maxLevel = sink ? sink.level_ : LogLevel.Warn;
		const toConsole = sink ? sink.hasConsoleTarget_ : true;
		if (level > maxLevel || !toConsole) return;

		const prefix = this.prefix_ ? [`${this.prefix_}:`] : [];
		// eslint-disable-next-line no-console
		console[method](...prefix, ...args);
	}

	public error(...args: unknown[]) { this.write_(LogLevel.Error, 'error', args); }
	public warn(...args: unknown[]) { this.write_(LogLevel.Warn, 'warn', args); }
	public info(...args: unknown[]) { this.write_(LogLevel.Info, 'info', args); }
	public debug(...args: unknown[]) { this.write_(LogLevel.Debug, 'debug', args); }
}
