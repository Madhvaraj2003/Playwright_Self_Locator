// Wrapper to force a score for the MCP mock without needing shell env var
if (!process.env.FORCE_SCORE) process.env.FORCE_SCORE = '0.9';
require('./mcp-mock.js');
