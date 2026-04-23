import { readConfigFile } from ".";

/**
 * Get environment variables for Agent SDK/Claude Code integration
 * This function is shared between `ccr env` and `ccr code` commands
 */
export const createEnvVariables = async (): Promise<Record<string, string | undefined>> => {
  const config = await readConfigFile();
  const port = config.PORT || 3456;
  const apiKey = config.APIKEY || "test";

  // When the default router target uses passthrough_auth, leave ANTHROPIC_AUTH_TOKEN
  // unset so Claude CLI falls back to its native OAuth credential (macOS Keychain /
  // ~/.claude/.credentials.json). ccr then forwards that real bearer upstream.
  const defaultRoute: string | undefined = config.Router?.default;
  const defaultProviderName = defaultRoute?.split(",")[0]?.trim();
  const defaultProvider = (config.Providers || []).find(
    (p: any) => p.name === defaultProviderName
  );
  const usePassthrough = defaultProvider?.passthrough_auth === true;

  return {
    ANTHROPIC_AUTH_TOKEN: usePassthrough ? undefined : apiKey,
    ANTHROPIC_API_KEY: usePassthrough ? undefined : undefined,
    ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`,
    NO_PROXY: "127.0.0.1",
    DISABLE_TELEMETRY: "true",
    DISABLE_COST_WARNINGS: "true",
    API_TIMEOUT_MS: String(config.API_TIMEOUT_MS ?? 600000),
    // Reset CLAUDE_CODE_USE_BEDROCK when running with ccr
    CLAUDE_CODE_USE_BEDROCK: undefined,
  };
}
