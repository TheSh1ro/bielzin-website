const sites: Record<string, string> = {
  'tiktok.com': 'TikTok',
  'instagram.com': 'Instagram',
  'facebook.com': 'Facebook',
  'google.com': 'Google',
  'google.com.br': 'Google',
  'bing.com': 'Bing',
  'youtube.com': 'YouTube',
  'youtu.be': 'YouTube',
  'reddit.com': 'Reddit',
  'linkedin.com': 'LinkedIn',
  'twitter.com': 'X',
  'x.com': 'X',
  't.co': 'X',
  'discord.com': 'Discord',
  'whatsapp.com': 'WhatsApp',
}

const apps: [RegExp, string][] = [
  [/\b(?:TikTok|musical_ly|trill)(?:\b|_\d)/i, 'TikTok'],
  [/\bInstagram\b/i, 'Instagram'],
  [/\b(?:Messenger|FB_IAB\/MESSENGER|MessengerForiOS)\b/i, 'Messenger'],
  [/\b(?:FBAN|FBAV|FB_IAB)\//i, 'Facebook'],
  [/\bWhatsApp\b/i, 'WhatsApp'],
  [/\bLinkedInApp\b/i, 'LinkedIn'],
  [/\bGSA\//i, 'Google'],
]

export function visitSource(host: string | null, agent: string | null) {
  if (host) {
    const site = Object.entries(sites).find(
      ([domain]) => host === domain || host.endsWith('.' + domain),
    )
    return { label: site?.[1] ?? host, detail: 'Domínio de referência · ' + host }
  }
  const app = apps.find(([pattern]) => pattern.test(agent ?? ''))?.[1]
  return app
    ? { label: app + ' (provável)', detail: 'Identificado pelo navegador interno do aplicativo' }
    : { label: 'Origem desconhecida', detail: null }
}
