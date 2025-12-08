interface PlaywrightBundle {
  chromium: any;
}

let cached: PlaywrightBundle | null | undefined;

export async function loadPlaywright(): Promise<PlaywrightBundle | null> {
  if (cached !== undefined) {
    return cached;
  }
  try {
    const mod = await import('playwright');
    if ('chromium' in mod) {
      cached = { chromium: (mod as any).chromium };
    } else {
      cached = null;
    }
  } catch (error) {
    cached = null;
  }
  return cached;
}

