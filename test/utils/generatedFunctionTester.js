/* global jest */

/* eslint-disable max-classes-per-file, no-multi-assign */
class GeneratedFunctionTester {
	constructor(func) {
		this.func = func;
		const lambdaInstances = (this.lambdaInstances = []);
		const send = (this.send = jest.fn().mockReturnValue(Promise.resolve()));
		const aws = (this.aws = {
			config: {},
			LambdaClient: class LambdaClient {
				constructor(config) {
					aws.config = config;
					this.send = send;
					lambdaInstances.push(this.send);
				}
			},
			InvokeCommand: class InvokeCommand {
				constructor(params) {
					Object.keys(params).forEach((key) => {
						this[key] = params[key];
					});
				}
			},
		});
	}
	/* eslint-enable max-classes-per-file, no-multi-assign */

	generatedWarmupFunction() {
		// eslint-disable-next-line no-new-func
		return new Function(
			'dependencies',
			'process',
			'console',
			`
      const require = (dep) => {
        if (!dependencies[dep]) {
          throw new Error(\`Unknow dependency (\${dep})\`);
        }

        return dependencies[dep];
      };
      const module = { exports: {} };
      ${this.func
				.replaceAll(/import (\{.*\}|\w+) from ('.*');/g, 'const $1 = require($2);')
				.replace('export const warmUp', 'module.exports.warmUp')}
      return module.exports.warmUp();
    `,
		);
	}

	executeWarmupFunction(args = {}) {
		return this.generatedWarmupFunction()(
			{
				'@aws-sdk/client-lambda': this.aws,
				...args.dependencies,
			},
			args.process || { env: {} },
			args.console || { log: () => {}, error: () => {} },
		);
	}
}

module.exports = { GeneratedFunctionTester };
