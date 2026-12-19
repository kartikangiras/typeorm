import { writeFileSync } from "fs"
import { reporters, type MochaOptions, type Runner } from "mocha"
import { cpus } from "os"
import { relative, resolve } from "path"

/**
 * Prints exactly what mocha's default `spec` reporter prints, and at the end of
 * the run writes `test-evidence.json` (next to where mocha was started) with the
 * CPU model and every test that passed.
 */
class EvidenceReporter extends reporters.Spec {
    constructor(runner: Runner, options: MochaOptions) {
        super(runner, options)

        const passed: { file: string; name: string }[] = []

        runner.on("pass", (test) => {
            passed.push({
                file: relative(process.cwd(), test.file ?? "").replaceAll(
                    "\\",
                    "/",
                ),
                name: test.fullTitle(),
            })
        })

        runner.once("end", () => {
            writeFileSync(
                resolve(process.cwd(), "test-evidence.json"),
                JSON.stringify({ cpu: cpus()[0]?.model, passed }),
            )
        })
    }
}

// mocha `require`s the reporter and needs the class itself, not a module object
export = EvidenceReporter
