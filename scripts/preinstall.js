const userAgent = process.env.npm_config_user_agent ?? ''
const execPath = process.env.npm_execpath ?? ''

const isPnpm =
  userAgent.startsWith('pnpm/') ||
  /(^|[\\/])pnpm(?:\.c?js|\.cmd)?$/i.test(execPath)

if (!isPnpm) {
  console.error(
    '\u001B[31mThis project requires pnpm as its package manager.\u001B[39m',
  )
  process.exit(1)
}
