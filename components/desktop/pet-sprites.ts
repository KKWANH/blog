// The desktop pets as pixel drawings: one letter is one pixel, 24 x 18, standing on the last row and facing right.
// k outline, o body, d shade, w light, p nose or cheek, e eye. A new pet needs an entry here and one in lib/display.ts.
export type Rows = string[]
type Pet = { colours: Record<string, string>; sit: [Rows, Rows]; walk: [Rows, Rows]; sleep: Rows; toy: Rows; says: string[] }

const HEIGHT = 18
/** Puts drawings on top of each other; each starts at its own row. */
function stack(...layers: Array<[Rows, number]>): Rows {
  const grid = Array.from({ length: HEIGHT }, () => [] as string[])
  for (const [rows, top] of layers) rows.forEach((row, y) => [...row].forEach((letter, x) => { if (letter !== '.') grid[top + y][x] = letter }))
  return grid.map((row) => Array.from(row, (letter) => letter ?? '.').join(''))
}

const catBody = ['.kk......kk.', '.kok....kok.', '.kpokkkkopk.', '.koodoodook.', 'kooooooooook', 'kooeooooeook', 'kooeooooeook', 'koowwppwwook', '.kowwwwwwok.', '..kkkkkkkkk.', '..koowwooodk', '..koowwooooook', '.kooowwooodook', '.koooooooooooook', '.koooooooodooook', '.kowoowoooooook', '.kwwkkwwkoooook', '..kk..kkkkkkkk']
const catWalk = ['................kk....kk', 'kk..............kok..kok', 'kok.............kokkkkok', 'kok............koooooook', '.kok...........kooeooeok', '.kokkkkkkkkkkkkkooeooeok', '..koodoodoodoooowwwppwwk', '..kooooooooooooookwwwwk.', '..koooooooooooooookkkk..', '..kooowwwwwwwwooook.....']
const stepOne = ['..kookkkkkkkkkkook......', '..kok.kok....kok.kok....', '.kok..kok...kok..kok....', '.kk....kk...kk....kk....']
const stepTwo = ['..kookkkkkkkkkkook......', '...kokkok....kokkok.....', '...kokkok....kokkok.....', '...kk.kk.....kk.kk......']
const cat: Pet = {
  colours: { k: '#2b2430', o: '#f4a64f', d: '#d47f2c', w: '#fff6e8', p: '#ff8fa6', e: '#2b2430' },
  sit: [
    stack([['................kk', '...............kook', '...............kook', '...............kdok', '..............kook', '..............kook', '.............kook', '.............kok'], 7], [catBody, 0]),
    stack([['................kkk', '...............kooodk', '..............kookkook', '.............kook..kk', '.............kok'], 10], [catBody, 0]),
  ],
  walk: [stack([catWalk, 4], [stepOne, 14]), stack([catWalk, 4], [stepTwo, 14])],
  sleep: stack([['..kk......kk', '..kokkkkkkok.kkkkkk', '..koooooooookooodook', '.kooooooooooodooooook', '.kookkookkooooooodoook', '.koowwppwwoooooooooook', '.kowwwwwwwoooooookkkook', '..kkwwwwkkkkkkkkkoodok', '...kkkk.........kkkkk'], 9]),
  toy: ['.kkkk.', 'krrwrk', 'krwrrk', 'kwrrwk', 'krrwrk', '.kkkk.'],
  says: ['meow', 'purr', '♪'],
}

const dogBody = ['.kk.......kk.', 'kodk.....kdok', 'koddkkkkkddok', 'koooooooooook', 'kooeoooooeook', 'kowewwkwwewok', 'kwwwwkkkwwwwk', 'kwwwwwkwwwwwk', '.kwwwkpkwwwk.', '..kkkkkkkkk..', '..krrrrrrrk..', '..koowwwwooook', '.kooowwwwoooook', '.kooowwwwooooook', '.koooowwoooooook', '.koowoooowooook', '.kwwkkkkkwwkkkk', '..kk.....kk']
const dogWalk = ['...............kk....kk.', '..kkk..........kok..kok.', '.kowwk.........kokkkkok.', '.kowkk.........koooooook', '.kook..........kooeooeok', '..kokkkkkkkkkkkkooewwewk', '..koooooooooooorwwwwkkwk', '..koooooooooooorrwwwwwk.', '..koooooooooooooorkkkk..', '..koowwwwwwwwwooook.....']
const dog: Pet = {
  colours: { k: '#2b2430', o: '#d98a4a', d: '#b86a30', w: '#fff4e4', p: '#ff7d92', e: '#2b2430', r: '#d9412a' },
  sit: [
    stack([['...............kkk', '..............kowwk', '..............kowkk', '..............kook', '..............kok'], 9], [dogBody, 0]),
    stack([['................kkk', '...............kwwok', '...............kkwok', '..............kook', '..............kok'], 9], [dogBody, 0]),
  ],
  walk: [stack([dogWalk, 4], [stepOne, 14]), stack([dogWalk, 4], [stepTwo, 14])],
  sleep: stack([['..kk......kk', '.kodkkkkkkdok.kkkkk', '.koooooooooookooooook', '.koooooooooooooooooook', '.kokkowwokkoooooooooook', '.kwwwwkkwwwwooooooookok', '.kwwwwwwwwwwoooooookwok', '..kkkkwwkkkkkkkkkkkwwk', '......kk..........kkk'], 9]),
  toy: ['kk..kk', 'kwkkwk', '.kwwk.', '.kwwk.', 'kwkkwk', 'kk..kk'],
  says: ['woof', 'wag wag', '♪'],
}

const duckTop = ['........kkkkk', '.......koooook', '.......koooeokk', '.......koooepppk', '.......kooopppppk', '.......koooookkk', '..kk...kooook', '.kook.koooook', '.koookooooooook', '.kooooddddoooook', '..koodddddoooook', '..koooddddooook', '...koooooooook', '....kkkkkkkkk']
const duck: Pet = {
  colours: { k: '#3a2c1c', o: '#ffd84d', d: '#f0b92e', p: '#f5832b', e: '#2b2430', w: '#fff' },
  sit: [stack([duckTop, 2], [['......pp..pp', '......ppp.ppp'], 16]), stack([['..kk', '.kook'], 7], [duckTop, 2], [['......pp..pp', '......ppp.ppp'], 16])],
  walk: [stack([duckTop, 2], [['.....pp....pp', '.....ppp...pp'], 16]), stack([duckTop, 2], [['.......pp.pp', '.......pppppp'], 16])],
  sleep: stack([['.......kkkkkk', '......kooooook', '..kk..koookkook', '.kook.kppoooooook', '.koookkppddoooooook', '.koooooodddddoooook', '..kooooooddddooook', '...kooooooooooook', '....kkkkkkkkkkkk'], 9]),
  toy: ['......', '.kkkk.', 'kwwwwk', 'kwddwk', 'kwwwwk', '.kkkk.'],
  says: ['quack', 'quack?', '♪'],
}

const robotTop = ['......p', '......k', '.kkkkkkkkkkk', 'kwwwwwwwwwwwk', 'kwsssssssssok', 'kwssesssessok', 'kwssesssessok', 'kwsssssssssok', 'kwooooooooook', '.kkkkkkkkkkk', '....koook', '..kkkwwokkk', '.kokwwwoookkok', '.kokowwoookok', '..k.kkkkkk.k', '...kkkkkkkkk']
const robot: Pet = {
  colours: { k: '#28323f', o: '#aebccb', w: '#e8eef5', s: '#17303a', e: '#54f0d0', p: '#ff6b4a', d: '#54606e' },
  sit: [stack([robotTop, 0], [['..kdkkdkkdk', '...kk.kk.kk'], 16]), stack([robotTop, 0], [['......e'], 0], [['..kdkkdkkdk', '...kk.kk.kk'], 16])],
  walk: [stack([robotTop, 0], [['..kdkkdkkdk', '...kk.kk.kk'], 16]), stack([robotTop, 0], [['..dkkdkkdkkd', '...kk.kk.kk'], 16])],
  sleep: stack([robotTop.slice(2, 10), 6], [['...kkkkkkkkk', '..kwwoooooook', '..kkkkkkkkkkk', '...kk.kk.kk'], 14]),
  toy: ['.bbgg.', 'bbggyy', 'bggyyr', 'ggyyrr', 'gyyrrv', '.yrrv.'],
  says: ['beep', '01', '♪'],
}

export const pets: Record<string, Pet> = {
  cat,
  shadow: { ...cat, colours: { k: '#15131c', o: '#3c3a4a', d: '#2c2a38', w: '#5b586c', p: '#ff9db0', e: '#ffe066' } },
  dog, duck, robot,
}
export const toyColours: Record<string, string> = { k: '#2b2430', r: '#e2483d', w: '#fff6e8', d: '#e6c79a', b: '#5b8def', g: '#4cc98a', y: '#ffd84d', v: '#9b6bf2' }
