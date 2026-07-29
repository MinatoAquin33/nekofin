import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('player playback speed wiring', () => {
  it('passes the selected rate to the native mpv view', () => {
    const source = readFileSync(resolve(process.cwd(), 'components/player/index.tsx'), 'utf8');

    expect(source).toMatch(/<ExpoMpvView[\s\S]*?speed=\{rate\}/);
  });
});
