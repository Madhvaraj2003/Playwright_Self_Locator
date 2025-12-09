// MCP mock server returning deterministic real locators for fields
const express = require('express');
const app = express();
app.use(express.json({ limit: '10mb' }));

app.post('/mcp/locator-analyzer', (req, res) => {
  const body = req.body || {};
  const field = body.field || (body.failure && body.failure.fieldName) || null;
  const suggestions = {
    usernameField: '#username',
    passwordField: '#password',
    loginButton: '#submit'
  };
  const suggestedLocator = suggestions[field] || '#submit';
  const score = 0.98;
  console.log('[MCP mock] field:', field, '-> suggesting', suggestedLocator, 'score', score);
  res.json({ suggestedLocator, score });
});

const port = process.env.PORT || process.argv[2] || 9000;
app.listen(port, () => console.log(`MCP mock listening at http://localhost:${port}`));
