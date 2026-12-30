# Rainbow School: Class 3 Masti

A free 3D school game that runs in the browser. You are a boy or girl in Class 3. Attend classes, ask teachers your doubts, share your tiffin, play cricket, and get into a little mischief.

**Play now: https://pkhanna123.github.io/rainbow-school-game/**

![The school courtyard](docs/cover.jpg)

| In class | On the field |
|---|---|
| ![Class 3-A](docs/class.jpg) | ![Sports field](docs/field.jpg) |

## What you can do

- Walk into all 27 rooms on 3 floors, plus the courtyard, sports field, basketball court, play area and stage.
- Follow a real timetable from Monday to Saturday: assembly, 7 periods and a tiffin break.
- Sit in class and answer 3 questions a period in English, Hindi, Maths, EVS, Computer, Art, GK and PT.
- Ask a teacher a doubt, or type your own. Sums like `17 divided by 5` are worked out.
- Chat, joke, share tiffin, play stone-paper-scissors or play a prank on 14 classmates.
- Throw paper balls, planes, dusters, water balloons and banana peels. Friends throw back. Teachers chase you.
- Bat in the cricket nets, score goals, shoot baskets, ride the slide and swings, play the piano, paint, and make a volcano.
- Close any chat with the Close button, Esc, or by walking away. Press C, or "Sit in class" inside a chat, to go straight to your seat.
- Raise your hand in class, do homework and give it in, and take a 5-question weekly test on Saturday.
- Join a house and earn points, ask to be class monitor, lead the assembly, and borrow a library book.
- Win a race, play catch in the tiffin break, wish the birthday child, return a lost item, and pick up litter.
- Earn stars for 5 skills, find 7 rainbow stickers, and take home a report card.

## Controls

| Action | Computer | Phone |
|---|---|---|
| Move, run, jump | W A S D, Shift, Space | Left stick, push it fully, Jump |
| Look | Mouse | Drag the screen |
| Talk, sit, use | E | Do |
| Close a chat | Close button, Esc, or walk away | Close button |
| Sit in my class, raise hand, stand up | C, H, Z | Green buttons |
| Throw | Hold and release left mouse | Hold and release Throw |
| Bonk or kick the ball | F or right mouse | Bonk |
| Choose an item | 1 to 5 | Tap it |
| Timetable, map, skills, notebook, school life, menu | T, M, K, N, L, P | Buttons |

If it feels slow, open Menu and choose Fast graphics.

## Build it yourself

```
npm install
node build.mjs
```

This writes one offline file, `docs/index.html`. To run the feature checks, start `node tools/serve.mjs`, open `http://127.0.0.1:8124/?q=low`, and run `tools/test.js` and `tools/test2.js` in the console. Add `?tune` to the address for a panel that adjusts light and colour.

## Credits

Created and made by Parikshit Khanna.

- [three.js](https://github.com/mrdoob/three.js) (MIT)
- [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib)
- [N8AO](https://github.com/N8python/n8ao) (CC0)
- [lil-gui](https://github.com/georgealways/lil-gui) (MIT)
- Character animation clips from [KayKit](https://github.com/KayKit-Game-Assets) by Kay Lousberg (CC0)
- [Baloo 2](https://github.com/EkType/Baloo2) font by Ek Type (OFL 1.1)
- Quiz questions and dialogue drafted with Google Gemini, then checked. Code written with Claude.

This is a made-up story for fun. The characters and events are not real. It is not connected to, or approved by, any real school.

Code licence: MIT.
