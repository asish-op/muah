const art: Record<string, string> = {
  'Butterflies': '<path fill="url(#p)" d="M49 46Q-6 -25 9 39Q10 55 33 54Q0 77 29 85Q44 88 50 58Q56 88 71 85Q100 77 67 54Q90 55 91 39Q106 -25 51 46Z"/><path fill="none" d="M50 66V40Q45 25 38 26M50 40Q55 25 62 26"/>',
  'Bows & ribbons': '<path fill="url(#p)" d="M46 35L21 86L32 81L39 92L51 49L64 92L70 82L83 87L55 35Z"/><path fill="url(#p)" d="M50 36Q3 -12 7 39Q5 78 50 46Q95 78 93 39Q97 -12 50 36"/><rect x="40" y="32" width="20" height="19" rx="8" fill="url(#p)"/>',
  'CDs': '<circle cx="50" cy="50" r="45" fill="url(#s)"/><path d="M12 27L91 65Q81 84 59 94L29 10Z" fill="#fb93e6" opacity=".48" stroke="none"/><circle cx="50" cy="50" r="16" fill="#b6fdf9"/><circle cx="50" cy="50" r="9" fill="white"/>',
  'Flip phones': '<g transform="rotate(20 50 50)"><rect x="28" y="3" width="44" height="94" rx="12" fill="url(#p)"/><rect x="33" y="11" width="34" height="31" rx="4" fill="#abe1fb"/><path d="M25 48H75" stroke-width="7"/><circle cx="50" cy="61" r="7" fill="white"/><path d="M36 74H64M36 82H64" stroke-width="5" stroke-dasharray="5 6"/></g>',
  'Desktop': '<rect x="6" y="10" width="88" height="65" rx="5" fill="url(#s)"/><rect x="13" y="17" width="74" height="48" fill="#fb91ce"/><path fill="white" d="M37 26V59L45 51L54 64L61 59L52 47H65Z"/><path d="M40 75L32 88H68L60 75" fill="url(#s)"/>',
  'Pixel hearts': '<path fill="#ff367d" stroke-width="4" d="M9 27H19V17H39V27H46V34H54V27H61V17H81V27H91V54H81V64H71V74H61V84H39V74H29V64H19V54H9Z"/><path d="M22 43V32H32" fill="none" stroke="white" stroke-width="6"/>',
  'Doodles': '<path d="M47 81Q-10 20 24 19Q38 13 49 46Q58 7 83 20Q101 44 34 89M51 86Q-1 34 18 27Q31 15 49 52Q70 7 86 34Q90 52 43 83" fill="none" stroke="#d30051" stroke-width="4"/>',
  'Love letters': '<rect x="4" y="22" width="92" height="60" fill="#fff2f4"/><path d="M4 82L50 41L96 82M4 22L50 61L96 22Z" fill="url(#p)"/><path d="M50 66Q23 43 44 42L50 47Q61 35 64 48Z" fill="#e60054"/>',
  'Vintage stamps': '<path d="M18 9H82V91H18Z" fill="#fff5d5" stroke-width="6" stroke-dasharray="5 5"/><path d="M25 17H75V83H25Z" fill="#e38588"/><text x="50" y="64" text-anchor="middle" fill="white" font-size="44">♥</text>',
  'Barcodes': '<path d="M6 18H94V82H6Z" fill="white" stroke="none"/><path d="M13 47H89" stroke-width="41" stroke-dasharray="1 2 4 2 3 2 5 3 1 3"/><text x="50" y="78" text-anchor="middle" font-size="9" stroke="none">0 8 0 4 2 0 0 4</text>',
  'Sparkles': '<path d="M38 8Q41 49 74 50Q43 53 38 93Q34 54 4 50Q34 48 38 8M79 6Q79 24 96 25Q81 26 79 45Q75 27 62 25Q77 23 79 6" fill="url(#s)"/>',
  'Flowers': Array.from({
    length: 6
  }, (_, i) => '<ellipse fill="url(#p)" cx="50" cy="27" rx="15" ry="22" transform="rotate(' + i * 60 + ' 50 50)"/>').join('') + '<circle cx="50" cy="50" r="14" fill="#ffed74"/>',
  'Y2K fashion': '<path fill="url(#p)" d="M3 33Q25 25 50 39Q75 25 97 33L89 62Q63 83 55 46H45Q37 83 11 62Z"/><path d="M15 39L21 51M67 39L73 51" stroke="white" stroke-width="5"/>',
  'Party': '<path fill="url(#p)" d="M11 90L28 28Q65 37 72 68Z"/><path d="M23 41L54 73M16 63L31 83" stroke="#ffdf55" stroke-width="6"/><path d="M50 31Q86 1 53 9M63 42Q77 22 93 36M76 56L96 51" fill="none" stroke="#c22773" stroke-width="5"/>'
};
export const stickers: Record<string, string> = {
  'Chrome hearts': '/heart.webp',
  'Metallic stars': '/star.webp',
  'Lipstick kisses': '/kiss.webp',
  'Candy hearts': '/candy.webp',
  'Digital cameras': '/camera.svg',
  ...Object.fromEntries(Object.entries(art).map(([name, path]) => [name, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 100 100"><defs>' + ['#ff98ca', '#cdced6'].map((c, i) => '<linearGradient id="' + (i ? 's' : 'p') + '" x2=".2" y2="1"><stop stop-color="' + c + '"/><stop offset=".35" stop-color="white"/><stop offset=".56" stop-color="' + (i ? '#50495f' : '#d80f65') + '"/><stop offset=".85" stop-color="' + c + '"/><stop offset="1" stop-color="white"/></linearGradient>').join('') + '</defs><g stroke="#29202c" stroke-width="2" stroke-linejoin="round">' + path + '</g></svg>')]))
};
