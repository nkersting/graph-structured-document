import { describe, expect, test } from 'bun:test';
import { resolveGenerationKeys, withModelDefaults } from '../../shared/generation-keys.ts';

describe('generation credentials', () => {
  test('the Pexels setting overrides the backend default', () => {
    expect(resolveGenerationKeys({ pexelsKey: ' browser-pexels ' }, { pexelsKey: 'backend-pexels' }).pexelsKey).toBe('browser-pexels');
  });
  test('blank optional Pexels setting retains the backend fallback', () => {
    expect(resolveGenerationKeys({ pexelsKey: ' ' }, { pexelsKey: 'backend-pexels' }).pexelsKey).toBe('backend-pexels');
  });
  test('both user keys survive a serialized worker handoff', () => {
    const keys = resolveGenerationKeys({ anthropicKey: 'test-anthropic', pexelsKey: 'test-pexels' });
    expect(resolveGenerationKeys(JSON.parse(JSON.stringify(keys)))).toEqual({ anthropicKey: 'test-anthropic', pexelsKey: 'test-pexels' });
  });
});
describe('model settings', () => {
  test('default to Opus 5.5 and gpt-6.2-astra when nothing is set', () => {
    const keys = withModelDefaults(resolveGenerationKeys({}));
    expect(keys.claudeModel).toBe('claude-opus-5-5');
    expect(keys.openaiModel).toBe('gpt-6.2-astra');
  });
  test('browser settings override backend CLAUDE_MODEL / OPENAI_MODEL', () => {
    const keys = resolveGenerationKeys({ claudeModel: ' claude-sonnet-5-5 ', openaiModel: 'gpt-5.5' }, { claudeModel: 'claude-haiku-5-5', openaiModel: 'x' });
    expect(keys.claudeModel).toBe('claude-sonnet-5-5');
    expect(keys.openaiModel).toBe('gpt-5.5');
  });
  test('backend model defaults apply when the browser sends none', () => {
    // Regression: the worker re-resolves forwarded user input with the env fallback.
    const forwarded = JSON.parse(JSON.stringify(resolveGenerationKeys({ anthropicKey: 'k' })));
    expect(withModelDefaults(resolveGenerationKeys(forwarded, { claudeModel: 'claude-haiku-5-5' })).claudeModel).toBe('claude-haiku-5-5');
  });
  test('malformed model values fall back instead of reaching the API', () => {
    expect(withModelDefaults(resolveGenerationKeys({ claudeModel: 'bad model"}' })).claudeModel).toBe('claude-opus-5-5');
  });
  test('the OpenAI key and models survive a worker handoff, server secrets are not forwarded', () => {
    const user = resolveGenerationKeys({ openaiKey: 'sk-user', claudeModel: 'claude-sonnet-5-5' });
    const forwarded = JSON.parse(JSON.stringify(user));
    expect(forwarded).toEqual({ openaiKey: 'sk-user', claudeModel: 'claude-sonnet-5-5' });
    expect(resolveGenerationKeys(forwarded, { openaiKey: 'sk-server' }).openaiKey).toBe('sk-user');
  });
});
