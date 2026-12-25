"use strict";
/* The notes under the bouquet - a different one every day.

   A message that ends with a date in brackets, like "(December 25th)", shows on that day, every year -
   the birthday note too, "(December 9th)".
   Every other day gets one of the numbered messages. Each of her years (birthday to birthday) has its own
   random order, and no message comes twice in a year. With more messages than days, some are left over
   each year: those get their place first the next year (the longer one has waited, the sooner), at a
   random point in it. Every phone and computer shows the same note on the same day.

   Adding messages: just give each new one the next number - nothing else. Each year is made of the messages
   there were on her birthday: the site looks that up on GitHub (this file as it was at the end of that day),
   so messages added during the year wait for her next birthday by themselves, and are sure to come up then.
   The year she is in stays exactly as it was.
   A message's number is its name: rewording a message is fine (the new words show at once), but don't change
   its number, and rather than deleting one, rewrite it - deleting one shuffles the rest of the year a little,
   and a message she has already seen might come again.

   Long messages wrap by themselves; a "|" starts a new line where you want one. Lines starting with "#"
   are ignored. To see another day's note, add "?date=2026-12-25" to the page's address.

   Put [ ] around words to give them the day's effect, like "[Merry Christmas!] | hope you ...": a party on
   her birthday, fairy lights and snow at Christmas, gold and fireworks at New Year, pink on the Women's Days,
   chalk on Teacher's Day (which day gets which: NOTE_EFFECTS in settings.js). The brackets themselves don't show. */

const MESSAGES = `
1. it's nice to see you chase your goals. just don't forget to take care of yourself, too.
2. in case nobody tells you today, you are doing great and i'm proud of you.
3. remember to eat well, drink enough water and have a good rest.
4. make sure to enjoy every moment today and keep your smile on your face.
5. i hope today is kind to you, may it bring peace, blessings, and joy to your good heart.
6. if i could give you one thing of myself in life, i would give you the ability to see yourself through my eyes. only then would you realize how brilliant you are.
7. your eyes are not your lips, so don't make them red. also your lips are pretty, so use them to smile, smile for future days, remember that.
8. the little you would be so proud of the grown up version of yourself, and she would cheer for what you are fighting for and will achieve.
9. you can cry as much as you want, but at the same time, smile more, too.
10. the little you would give you a hug, and your future self would pat your head for all of your diligence in the present.
11. nobody is flawless, everybody makes mistakes, but what matters more is what you learn from them and how you keep improving yourself.
12. you are just a kid that is being forced to be mature in this society, so be a bit more gentle with yourself.
13. everything will be alright. the sky will be clear after a storm.
14. there are so many first times to look forward to, so be curious and start experiencing.
15. if you ever feel stuck and the world turns its back on you, just remind yourself that you aren't dealing with this alone.
16. in you, you are beautiful, giving, gentle, and caring.
17. believe in yourself. even if you don't, pretend that you do and at some point, you will.
18. you are braver than you believe and stronger than you seem and smarter than you think.
19. do the best you can until you know better. then when you know better, do better.
20. be not afraid of growing slowly, be afraid only of standing still.
21. all of your past failures will nourish your successes in life.
22. when someone tells you 'no' it doesn't mean you can't do it, it simply means you can't do it with them.
23. success isn't about the end result, it's about what you learn along the way.
24. your past never decides who you are, who you wanna become does. so don't look back and keep moving forward.
25. give yourself time, then everything will come up roses.
26. not everyone deserves to be in your circle, not everything deserves to be on your schedule.
27. sometimes the most productive thing you can do is rest.
28. how you treat yourself is how you're inviting the world to treat you.
29. love yourself first, and everything else falls in line.
30. lighten up on yourself. no one is perfect. gently accept your humanness.
31. your peace always comes first.
32. you deserve calm and comfort.
33. it is okay to pause and focus on yourself.
34. protect your peace and never feel guilty for it.
35. let today fill your mind with positive energy.
36. be gentle with yourself, even strong hearts need time to recover.
37. make time for yourself and let your strength rebuild in silence.
38. you don't need to solve everything today, sometimes you only need to breathe.
39. give yourself permission to pause and notice what your heart needs.
40. your happiness deserves time, attention and care.
41. celebrate yourself for making it through the days that felt difficult.
42. you are enough even on the days when you feel like you are falling behind.
43. love yourself through every season, not only the easy ones.
44. give yourself patience while you become the person you are meant to be.
45. your work matters, but so does the person doing the work.
46. taking a break is part of working well, not a sign of weakness.
47. you can be dedicated to your career without neglecting yourself.
48. protect your energy at work so you still have something left for yourself.
49. you don't have to answer every demand immediately, give yourself room to think and process.
50. taking care of yourself is not selfish, you deserve care too.
51. you don't have to be strong every moment, you are allowed to have difficult days.
52. choosing yourself is not selfish actually, you choose peace for yourself, so don't feel too guilty about it.
53. rest your mind, soften your expectations and give yourself time.
54. you are allowed to step away from what drains you.
55. give yourself permission to slow down when your mind needs a break.
56. always believe that something wonderful is about to happen.
57. if you believe in yourself, anything is possible.
58. focus on improving yourself, not proving yourself to the world.
59. every challenge makes you stronger and wiser. you're growing, learning and evolving into the best version of yourself.
60. you have a kind heart and a pure soul.
61. the world is a little kinder with you in it. i hope some of its kindness finds its way back to you.
62. no matter what life challenges you with, i hope you always face them fearlessly and shine even brighter, instead of letting them discourage you.
63. good things take time, so be patient and you'll see them come into your life.
64. you are precious and you matter.
65. you are your own experiment, you are your own work of art.
66. dream big, work hard and surround yourself with good people.
67. success is the sum of small efforts.
68. has anyone told you 'you did a good job!' today? no? then, you did amazing today. i'm proud of you.
69. if you need to talk, i'm here if you need a listener.
70. it's okay to cry, but don't forget to smile more after.
71. your death is way more guaranteed than your wedding day, so instead of looking for the love of your life, start living your life with love.
72. people are going to criticize you for everything. keep setting boundaries, even if they call you dramatic or extreme.
73. just checking in. i hope you drank water today, ate something good and didn't stress so much.
74. life is not perfect, but that doesn't mean it has to be bad all the time. your life is meant to be lived, not just finished.
75. you are not meant to be productive all the time. rest and enjoy it as much as you possibly can.
76. your value doesn't decrease based on someone's inability to see your worth.
77. you don't need to suppress your energy just to be around people who are unable to endure it.
78. don't lose your spark, everything will be okay, you will find yourself back in life. trust me.
79. yesterday is history, tomorrow is a mystery, but today is a gift. that's why it's called the present.
80. it's cool to do both by the way; work hard, and rest your mind and your body; nourish yourself and satisfy your cravings.
81. you're allowed to shift direction and pace. you can hold both stillness and storm, softness and strength.
82. i see how much you try, how much you just want to fly like the rest. the world must feel heavy on your delicate shoulders. but you're enough. you're enough for me. you're enough for everyone.
83. just to let you know, i'm so lucky to have you in my life. you have been so amazing and i'm truly happy that we met.
84. take it easy. we are all struggling to be an adult.
85. today is a long day for you. sleep well tonight, ok?
86. i'm proud of you for winning silent battles that no one knows about, for choosing to keep going even when everything feels heavy.
87. i'm proud of you for existing, for waking up and facing life even when you don't feel like it.
88. i'm proud of you for being strong when all you wanted to do was to cry.
89. thank you for being kind and sincere even when the world isn't.
90. probably no one notices but i know you are doing your best. you are doing a good job so don't give up.
91. life is not what could have been, it's what is happening and what you become after everything. so don't hold on to the regrets, go enjoy and explore new possibilities.
92. i am so proud of you because i know how hard you try every day.
93. maybe sometimes you miss the old version of yourself, but hey, changing means you become better and stronger. so love this version of you as well.
94. life can be tough sometimes, you know you don't have to rush to become this perfect, responsible adult. sometimes being a carefree kid isn't a bad idea.
95. you don't have to carry the weight of the world on your shoulders all the time.
96. i just want to remind you that you are lovable, are worthy of love and deserve to be loved.
97. hey, after all the busyness, make sure you dress well, rest well, eat well and drink plenty of water, okay?
98. take good care of yourself. don't let yourself get too tired, alright?
99. you have a bright smile and you must use it because it will cheer people up.
100. just reminding you, you are incredible, stunning and adorable.
101. i hope the world is kind enough to let you keep that beautiful smile.
102. i know life hasn't been easy, so please take time to appreciate yourself, for choosing to keep going even when it's hard. you deserve to be proud of yourself.
103. i know you have many dreams and goals right now, i also know the world is still waiting to see you bloom.
104. may you never have to give up the things that make you, "you".
105. may your heart be filled with joy and may you never run out of reasons to smile.
106. don't be so hard on yourself. you are still learning how to become the person you want to be.
107. it's okay to feel left behind sometimes, to doubt yourself, or to feel like you haven't become the best version of yourself yet.
108. i hope you never lose the softness in you just because life taught you how harsh it can be.
109. the person you become someday will definitely be proud of the girl who kept going when no one knew what she had been through.
110. may the world never make you forget how beautiful it is to be yourself.
111. there is still so much ahead, so do not let one difficult season make you forget how beautiful the future can be.
112. life is not a race. what matters is not how far others have gone, but whether you are a little farther than you were yesterday.
113. life is too short to make yourself small just because someone doesn't like you.
114. may you always have the courage to choose what is best for you, without ever being afraid to be yourself.
115. just like a flower, you need time to bloom.
116. always remember to take care of yourself because you're a great person and you're more important than you think.
117. i hope life treats you well, and if it doesn't, i hope you treat yourself well.
118. every piece of you is worth loving.
119. never stop pursuing the things you love, even when the road gets bumpy.
120. may your heart always find a reason to smile.
121. i know you've been working so hard and i'm proud of you.
122. life is too short, just ignore toxic people and enjoy your life.
123. you are not hard to love, you know? just because some people couldn't love you the way you needed doesn't mean you're difficult to love.
124. it's okay to feel everything you're feeling right now. there is no rulebook on how to handle what life throws at you.
125. no one has the right to tell you how you should be feeling. you're doing the best you can, even if it doesn't feel like it.
126. give yourself the space to heal in your own time, in your own way.
127. i'm so proud of you. because you've survived your hardest days, and better days are coming your way.
128. don't forget that you learned to laugh before you learned to talk.
129. just in case no one has told you today. you are beautiful, you are smart, you are amazing, you are important and you are so loved.
130. there will be plenty of times you feel small and doubtful, when everything gets dull and you don't know where life is leading you. it's okay, you gotta get going. believe in yourself, in whatever you are doing.
131. i'll sit with you talking about everything and nothing if it means you'd feel like yourself again.
132. when your thoughts turn unkind, borrow these eyes of mine and i'll show you the good you've been struggling to find.
133. behind the girl who overthinks everything is a little kid who just wanted to be seen and be loved.
134. i know it's kinda sad, but, it's okay to be burnt out and do nothing, it's okay to not feel at your best, it's okay to do badly.
135. i found something pretty impressive today. it's you. you're still here, still trying. that is amazing.
136. look how much you've grown so far. that's a win, just saying.
137. just a reminder, you are still blooming. trust me, you will shine bright one day.
138. you have an enchanting smile, so don't hide it away. your eyes are also pretty, so don't let them always carry tears.
139. you are strong, believe in yourself, you are not afraid, you can do it.
140. i applaud your journey of growth and cheer for what you have achieved in life.
141. among those words said to you, you are the most important one.
142. don't be so sad, i know you did everything you could and you tried your best.
143. do what you love and love what you do.
144. you look good today. i haven't seen you, but i know you do. you always do.
145. you are kind and soft and good. i hope life is as good to you as you are to the world around you.
146. if it doesn't happen the way you wanted, it will happen in a better way than you imagined.
147. what they hate in you is what's missing in them. keep shining.
148. everything will come to you at the perfect time, in a way that is beyond your expectation.
149. don't let the negative thoughts in your head fool you. you are so much more than those words.
150. just because you're having a rough day doesn't mean you're a mess. struggling is part of being human. you're still awesome even on the tough days.
151. you are allowed to rest, the world can wait a little.
152. just because you could be doing more, doesn't mean you aren't doing enough.
153. i'm proud of you and you should be proud of yourself too for making it this far. you can do this. just one step at a time.
154. may your worries get distracted on their way to bother you tonight.
155. don't be a bully to yourself.
156. stop apologizing for having emotions.
157. you are capable, worthy, resilient and enough.
158. you deserve the same grace you give others.
159. i hope you have a great day because you are a great person and you deserve the best.
160. the world is so much brighter with you in it.
161. what lies ahead is even better than what you're leaving behind.
162. if it makes you happy, don't worry what others think, just laugh.
163. you're gonna be just fine. just stop your crying, and everything will be alright.
164. go at your own pace in a world that's always rushing. you will get there eventually.
165. i hope you heal from the things no one ever apologized for.
166. no matter how hard life gets, you can always lie down and do nothing for a while.
167. may you never lose hope in the beautiful things that haven't happened yet.
168. it is not your responsibility to correct every false version of you that exists in someone else's head.
169. even a delayed train reaches its destination. your train is late, not lost. keep going, the destination is still yours.
170. no one knows how many times you've turned pain and tears into power to become who you are today.
171. i hope beautiful things happen to you, and when they do i hope you can believe you are worthy of every single one of them.
172. remember to love yourself as much as you love the people you love.
173. you are not who you were a year ago, you have grown a lot.
174. be proud of how hard you are trying.
175. all your hard work will be worth it in the end.
176. never forget how special you are.
177. the truth is, everyone is going to hurt you in some way. you just have to find the ones worth suffering for.
178. rest without guilt. you're a human, not a machine.
179. make someone smile every day, but never forget that you are someone too.
180. you don't have to make your problems smaller 'cause you think someone else has it worse. if it matters to you, then be real with it.
181. you are worthy of all the love, all the efforts, being chosen, receiving everything you want.
182. if i'm no longer part of your life, i still hope for your happiness and success.
183. i might not see you, and you might not hear from me, but know that i'll always believe in you. every step you take, every dream you reach, i'll be cheering for you in the quietest way.
184. you did more than you think. you dreamed, you started over, you loved, you chose peace, you grew, you had fun, you took time, you treated yourself, you let go, you showed up, you slowed down, ... you did a lot.
185. some of the best parts of your life haven't even found you yet. keep going.
186. sometimes taking a step forward, making progress means you gotta stop for a while, take a moment to figure things out.
187. if you can overthink the worst, why can't you overthink the best?
188. forgive yourself for not knowing earlier what only time could teach.
189. sometimes the thing you're most proud of is also the thing that exhausted you the most. people can admire what it cost you without knowing the cost.
190. maybe your path is harder because your calling is higher.
191. take a look behind you and see how far you've come.
192. be gentle. you are meeting parts of yourself you have been at war with.
193. you are so used to your features, you don't know how beautiful you look.
194. you are going through a lot right now. i hope you find your own peace.
195. sometimes, what didn't work out for you, in fact, worked out for you.
196. don't stress too much for a life that can end at any time. make sure to live.
197. be kind. i know you are surviving and struggling with things you never speak about.
198. your time on earth is limited, so satisfy your soul, not society.
199. the best decisions usually feel lonely before they feel right.
200. it has always been hard, but you have always been brave and that's why you've gotten this far.
201. some days you move forward, other days you slow down to catch your breath. they are both progress.
202. you are strong enough to face it all even if it doesn't feel like it right now.
203. sometimes the bad things that happen in your life put you directly on the path to the most wonderful things that will ever happen to you.
204. the joy is coming even if you can't see it yet.
205. i hope you become filled with so much happiness that it heals every part of you.
206. the season you are in is not the season you will always be in.
207. just be yourself and everyone and everything will find you.
208. sometimes you need to get out of your own way. your feelings are valid, but they shouldn't hold you back.
209. you are worthy of every drop of love and joy this life has to offer.
210. i hope you eventually live the life you've always dreamed about and i hope nothing haunts you for too long and i hope you are kind to yourself.
211. there are good memories that you haven't made yet. so be excited for what is coming in your life.
212. your story isn't over just because this chapter is hard. a good ending is waiting for you.
213. i hope you stop rejecting parts of yourself that you think are unlovable.
214. what matters most is how you see yourself.
215. you deserve the softness you treat others with.
216. please love yourself instead of loving the idea of other people loving you.
217. when you can't look on the bright side, i will sit with you in the dark.
218. being a nice person means being nice to yourself too.
219. don't live in your past. live your life. don't let tragedy define you.
220. no one will ever know exactly what it's like to be you, so i hope you stop clinging to what others may or may not be thinking, and live your best life.
221. you fall. you break. you fail. but then you rise. you heal. you overcome.
222. be yourself so the right people looking for you, can find you.
223. do not be afraid to do things alone, some things are only meant for you.
224. whatever choice you make, make peace with it. if it works out, be grateful. if it doesn't, be proud you tried.
225. you might not even be close to where you want to be, but you are very far from where it all started.
226. you shall not worry about what you cannot control.
227. you will get there. but right now you are here, and here is wonderful.
228. you don't always need advice, sometimes a hug is just enough. i can't hug you right now, but let my prayers hug you today.
229. sometimes, the only thing you can do is let it end, let it hurt, let it heal, let it go.
230. may every good thing make its way to you. when they come, embrace them.
231. living, loving, healing, learning, growing.
232. live your life before life leaves you.
233. if everything around seems dark, look again, you may be the light.
234. you radiate kindness no matter what you are going through. thank you for being kind.
235. you are one of the most special humans to exist in this world and you deserve the same love and consideration you give everyone around you.
236. if you spill the water, get a towel. crying doesn't pick it up. but you can still cry while doing it. this is not about spilling the water.
237. it had to hurt so you could find out how strong you are. it had to fall apart so you could rebuild something better. it had to happen so you could grow.
238. and if no one sees you, i see you, i'm proud of you.
239. maybe the universe has been looking after you in little ways you haven't noticed yet.
240. i hope life gets a little easier for you soon. i hope something good finds you on the days you are tired of being strong.
241. hope today softens what's been tense, heals what's been tired, and brings you closer to the peace you've been praying for.
242. may today illuminate your path with light, peace and lots of love.
243. if you look back, you see that: loss teaches you how to appreciate, deviation helps you find the right track, failure gives you experience. so you can always restart, don't be afraid.
244. it's okay if all you did was exist today.
245. it's okay, you can try again tomorrow. you did great.
246. the world is always trying to make you feel like you have to do more, be more. but maybe you have enough, you do enough, you are enough.
247. it's okay to take it slow. what's meant for you won't pass you by just because you took your time.
248. trust yourself a little more. you've already become so much braver than you used to be.
249. not everything that leaves your life is a loss. sometimes, it's making room for something new, something better.
250. this chapter isn't the end of your story. there are still so many good things waiting for you to discover.
251. you'll experience so many more moments of peace, of overwhelming happiness, of gratitude, of love, of life. hold onto that, and don't let go.
252. you are the greatest masterpiece you'll ever work on.
253. allow yourself to love your body when it changes, your mind when it needs rest, your heart when it is wounded.
254. when you try to be kind to everyone, i hope you include yourself too.
255. things may bring you down, but you have it in you to bounce back.
256. let today be about everything you already have instead of everything you still want.
257. you can't add days to your life, but you can add life to your days.
258. there are far far better things ahead than any you leave behind.
259. you can't always choose to be happy but you can choose to be kind to yourself when you are sad.
260. be proud of yourself because no one knows what it's like to be you every day.
261. celebrate your personal victories because no one else understands what it took to accomplish them.
262. somewhere there is a past you beaming with pride looking at all the progress you've made.
263. while you might be doubting yourself, i'm here admiring your strength.
264. let today be the day you only speak kind things about yourself.
265. honor the times you strived to become a better version of yourself.
266. courage doesn't always roar. sometimes it's the little voice at the end of the day that says "i'll try again tomorrow."
267. you don't have to be everyone's butterfly, be a bee. mind your business, make your honey, and sting people when necessary.
268. bad days are also part of a very good life.
269. don't shame yourself so hard for a mistake. you learn, that's important.
270. i hope the universe gives you all the good and genuine things that you deserve.
271. even on your darkest days, to me, you still shine the brightest.
272. in the end, they'll judge you anyway, so do what makes you happy.
273. be who you are. love what you love without worrying about what others think of you.
274. where you're standing right now was once the goal.
275. some people don't realize how much light they bring into other people's lives just by being themselves. you are one of those people. thank you for existing.
276. if you feel like it's rained too much in your life lately, imagine the flowers that are about to bloom.
277. chase everything you want, except love and death, they'll find you when it's time.
278. be who you are and say what you feel, because those who mind don't matter and those who matter don't mind.
279. life is a constant cycle of losing your spark and finding it again.
280. you've made it through every moment you thought you wouldn't. keep going.
281. sometimes, you already know the answer, your heart just needs a little more time to accept it before coming to a conclusion.
282. stop reopening the same wound just to see if it still hurts.
283. you don't always have to be doing something. you can just be and that's plenty.
284. you are allowed to move at your own pace. there is no rush here.
285. some of your best days are still to come. be patient.
286. never regret having a good heart. all the love you gave to the wrong people will always find its way back to you.
287. just a reminder that all you can do is the best you can do, so be patient with yourself.
288. don't spend today's sunshine worrying about the next rain.
289. exchange overthinking for overwhelming peace, that says "i will be okay without knowing everything."
290. thanks for being the person i can have deep conversations with but also laugh about the most random and dumb stuff.
291. love yourself, not because you are pretty, but because you are you. so love yourself. then you will see you are pretty.
292. maybe it will all work out so well that you'll laugh at how much you worried that it wouldn't.
293. you are not who you used to be, and maybe that's the point and it's still okay.
294. whatever you choose in this life, let it be a life you love living.
295. what you give does not always return, but what you give is always who and what you are.
296. may all your delulu come true true true.
297. don't ruin a good today by thinking about a bad yesterday. let it go.
298. it might take you a long time to realize that some things ending was actually the beginning.
299. you're not too sensitive, and the world needs more soft hearts.
300. you never have to apologize for your tears.
301. you deserve the same care you're always giving everyone else.
302. the world still has sweetness to show you.
303. one day you will find all the answers. but for now, focus on enjoying the present.
304. it's okay if your biggest achievement today was simply surviving.
305. do not think less of yourself just because today you were not at your best.
306. sometimes the best news comes right after the hardest week. keep going, because you never know what's waiting.
307. i hope you heal from things you don't talk about.
308. i hope you believe in yourself as much as i believe in you.
309. may you never go back to the dark places you fought so hard to get out of.
310. you can't win at everything, but at least you try.
311. everything happens for a reason, so stay true to yourself, and live your life to the fullest.
312. i hope the world is kind to you today, tomorrow, overmorrow, and forever.
313. life is indeed full of ups and downs, but i hope you will always find the strength to get back up.
314. do the things you love 'cause life has no rewind.
315. your past already took enough from you, don't let it take your future too.
316. in a couple of years it won't even matter how long it took. you'll just be glad you did it. stay focused.
317. please don't give up on your dreams just because your path looks different from everyone else's.
318. for your own sanity, take a break from what you can't control.
319. life can be a little bit draining sometimes, but don't forget to take care of yourself too.
320. don't put too much pressure on yourself. just do your best and that's more than enough.
321. may today be filled with gentleness and many things to look forward to.
322. just checking in that you are taking care of yourself. i care about you.
323. you are absolutely capable of creating the life you can't stop dreaming about.
324. always look for the good. the bad existing doesn't make the good any less real.
325. whatever you choose to do in this life, i hope that in the end your soul feels lighter.
326. like the moon, you must go through phases of emptiness to be full again.
327. maybe you don't realize it, but somewhere in this big busy world, your existence is someone's favorite.
328. whatever tomorrow brings you, today still deserves joy.
329. if life isn't gentle with you, then be gentle with yourself, you've endured so much. the least you can do is allow yourself to heal, to rest and feel better again.
330. how lucky am i, to exist at the same time as you.
331. nothing kills you faster than your mind. don't stress over things that are out of your control.
332. someday, everything will make sense. so for now, laugh at the confusion, smile through the tears and keep reminding yourself that everything happens for a reason.
333. after all the wild roads you have traveled, perhaps this could be the season where something good unfolds and comes full circle for you.
334. i wanna listen to the sound of your blinking, wanna listen to your hands soothe, listen to your heart beating, listen to the way you move.
335. the good days will outnumber the bad, keep that in mind.
336. hey. it's okay if you're still figuring it out. you're not late. you're just in a different chapter.
337. out of all the ways the universe could have unfolded, it made space for you. so keep finding joy, laugh until your sides hurt, tell people you love them and treat yourself with the respect you deserve.
338. let them be wrong about you, that's okay. focus on yourself.
339. i'll stand by you even if it means standing against the world.
340. your life is not yours if you always care about what other people think.
341. it's your first time living, so you need to be nicer and be more gentle with yourself.
342. there are so many things that you regret in life. you can always look back on the past, but it's so important to keep going, to grow from it, to learn from it. it's gonna be alright.
343. don't cry for what has passed, cheer because it happened.
344. may all your "soon" turn into "finally".
345. let your hope be relentless.
346. the love for yourself gotta be stronger than your desire to be loved by others.
347. remember to plant your own gardens and decorate your own soul instead of always waiting for someone to bring you flowers.
348. no matter how hard things get, remember i'm always in your corner. win or lose, i'm right here. anytime you ever need me. i'm here.
349. i know you will hurt. a lot. i know that things will be lost, that you will fall. over and over again. you will make mistakes. lots of them. but you will learn and do better. so get up.
350. you come into this world with only yourself and you leave with only yourself. so just be you and don't worry too much about what others think of you.
351. today is going to be better. if it's not, then tomorrow, you say it again because at some point, today will be better.
352. who cares, be happy, be weird, be cringe, be who you want to be. it's worth it if it makes you happy.
353. life is always better with you in it. i hope you know that.
354. no matter how rough the road gets, until you achieve your dreams, keep going, never, ever give up.
355. i hope that all of your tears and laughter come from happiness.
356. every version of you is necessary, even the ones you are ashamed of.
357. little joys are how you survive big sorrow.
358. you can't go back. you can't rewind. you can't undo it, unsay it, unfeel it. you're here now because of all of the things you wish never happened, happened. you have survived all your worst days. and you still have further to go.
359. to love at all is to put yourself at risk, you will be hurt. it is an absolute guarantee that if you work to love someone, if you yearn for love, you will suffer to a degree. and it's very important you understand this, it is not a bad thing.
360. there is no right way to be you, there is no right way to exist on this earth. you might be shamed, guilted, convicted for how you live, but who you are is you, and there is no changing that. you can change, which is a blessing, but even as you do, you're still just who you are.
361. let me hug all of your melancholy today. here is my warmest hug for you.
362. people might fake their feelings just to make you happy. but it's not your responsibility to figure that out. your responsibility is being honest with yourself. just do what you believe to be a good job.
363. everything you lost will be replaced with something better.
364. do kind things and let the universe sort out the rest.
365. you are a museum of everything you've loved.
366. i hope you find a place in this world where you're truly happy.
367. of course everything is falling apart. your new life will cost your old one. so don't stop recreating yourself if you need to.
368. you can have terrible days, lose your confidence, question yourself, or feel completely lost, and none of that changes your true self. it's just temporary.
369. ghost the world if that's what your peace requires. focus on yourself, on your emotions.
370. just a reminder that you deserve to feel proud of yourself, even if you're not exactly where you hoped you'd be by now.
371. i wish so many good things for you.
372. i hope you never doubt the impact of your existence.
373. may you never punish yourself for someone else's inability to see the love in your heart. you deserve someone who cherishes you, your heart, your soul and your mind.
374. you deserve all the love and kindness in the world.
375. when life starts to feel great again, you should let it. you deserve good things too.
376. you are, and always have been worthy of great things.
377. you are so much more than the negative thoughts in your head. you are precious. you are worth it. you are beautiful.
378. free yourself. the greatest prison people live in is the fear of what others think.
379. i hope you remember that you do not have to figure everything out today. some things will become clearer with time, and some answers will come as you live. for now, take care of yourself, enjoy what you can, and keep making room for the life you want to live.
380. your energy is your most expensive currency, and not everyone can afford it.
381. for once, just live for yourself even if you think it's selfish.
382. be yourself. you are the only person who's like you and that is an advantage. you are so unique and you are enough. you just haven't realized it yet. don't compare yourself to others. comparison destroys personality.
383. never let anyone kill your vibe when you're doing something you love.
384. not being good at something is the first step in learning how to be good at something.
385. everything you do will come back to you. do good, be good.
386. just because you're carrying it well, doesn't mean it's not heavy. be gentle with yourself.
387. better to be cringe in someone's mind than be caged in your own.
388. rest is a radical form of self-love in a world that glorifies exhaustion.
389. there is still so much more. more life left to live, more love to be felt, more sun waiting to kiss your skin, more doors to open for you.
390. there are so many good and beautiful things on their way to you.
391. allow people to have their moods, and allow those moods to have nothing to do with you.
392. when everything feels too much, i hope you remind yourself that you've made it through hard days before and you will again. this isn't the end, you're still becoming.
393. the only flaw that you have is that you don't give yourself enough credit.
394. may you be a magnet of miracles.
395. there is no hurry toward a life that is meant to be lived, not completed.
396. forgive the person you once were and look forward to the person you're becoming.
397. you can still be in the process of figuring things out. it's okay to not know everything right now.
398. you are not a problem that needs to be solved before you can be loved.
399. growth unfolds in spirals, not straight lines. every expansion outward pulls you deeper inward, each turn gently guiding you home to yourself.
400. i hope you can be gentle with yourself today, and if you can't be, i hope you let yourself rest anyway.
401. whatever you decide to do, make sure it makes you happy.
402. maybe this season feels heavy because you are becoming someone you have never been before.
403. nothing about you is too much. thank you for being here. thank you for being you.
404. you will live and learn and make mistakes and accidentally say the wrong things and people will love you anyways.
405. you're going to be okay. the bad doesn't last forever. happiness is coming your way. and i'm proud of you for staying strong.
406. i agree that you may still have a long way to go, but have you seen how far you've come?
407. don't abandon joy because it is brief. don't commit to solitude because happiness is fleeting. it's okay that good things do not last forever. it's okay to simply enjoy a thing for as long as you have it.
408. some of your favorite days haven't even happened yet, and that's the magic of being alive.
409. worrying doesn't take away tomorrow's troubles, it takes away today's peace.
410. your life will be wonderful because you are wonderful, and it will be full of love because you are full of love.
411. it won't suddenly happen overnight, but if you give up, it will never happen.
412. sometimes you don't need a sign from the universe. you need to trust what you're capable of doing.
413. you're not just this ... or this ... or that. you're a million things.
414. maybe you can't have it all, but you don't need it all.
415. in case you make yourself smaller and smaller and smaller, here's a hug.
416. there are people who don't see you even when you're right in front of them. and there are others who see you everywhere, even when you're not there.
417. when they tell you that it's impossible, remember that at the entrance of NASA it says: "it's aerodynamically proven that, due to its size and weight, the bee can't fly. but the bee doesn't know it."
418. you are not your thoughts. your worth is so much more than what your mind is telling you.
419. one day, you will look back on this time of your life with infinite gratitude that you pushed through.
420. you deserve to be loved and respected, always.
421. you are blooming just as beautifully as the flowers you love.
422. just as flowers find their way to bloom, you too find your way.
423. look at the flowers blooming around you. a gentle reminder that you are growing, too.
424. i want you. not to play with you, not to use you, not to hurt you, but to make you feel loved, happy, safe, protected, valued and supported. always.
425. you are important to me. 'important,' in Latin, means 'to carry within.' and that's exactly it: i carry you inside me. wherever i go, you are there with me.
426. just because you have a thought doesn't make it true. your thoughts are not always true. sometimes they're just a little bit of a mean thought. no matter what you think or feel, you are still enough.
427. you never lose, you either win or learn.
428. the world will convince you that you need more, i hope you carry the gratitude to see you already have enough.
429. i will always care for you. even if i can no longer be there for you to see it. you'll feel it in the breeze and the sunshine and the grass between your toes.
430. no matter how dark it gets, the sun will rise again and kiss your forehead, kiss your cheeks and kiss your smile.
431. there are no wrong decisions, because every choice simply takes you exactly where you're meant to go.
432. from the many hopes, i hope that you live with a calm heart.
433. if you don't know what to pursue in life right now, pursue yourself. pursue becoming the healthiest, happiest, most healed, most present, most confident version of yourself.
434. your self-love must be stronger than your desire to be loved. don't get so caught up in being someone else's favourite person that you forget to enjoy being your own.
435. there is so much more to life than the present.
436. what others think of you has nothing to do with who you are.
437. you don't have to be perfect to be deserving of good things.
438. be positive, think positive and positive things will happen.
439. you're going to be surprised real soon at how everything suddenly and miraculously worked in your favor. you will realize how your current situation was only leading you to be a blessing. nothing is a mistake.
440. next time when you think of something beautiful, don't forget to count yourself too.
441. the universe doesn't take from you without giving something better.
442. the beauty you see in anything is a reflection of the beauty in you.
443. being left out doesn't mean there's something wrong with you. sometimes people won't choose you. that doesn't mean you are any less wonderful.
444. appreciate what you have while you're working for what you want. don't spend so much time looking forward to the next chapter that you forget to live this one.
445. your direction is more important than your speed. so take it slow and enjoy the journey as much as you can.
446. and here you are, continuing on, despite how hard it's been. i'm proud of you.
447. when it gets hard to breathe and easy to spiral into dark thoughts, i want you to remember this: you are here for a reason. no matter how insignificant you currently feel, you are making a positive impact in this life.
448. 1 bad minute? you still have 59. 1 bad hour? you still have 23. 1 bad day? you still have 6. 1 bad week? you still have 3. 1 bad month? you still have 11. 1 bad year? you still have your whole life.
449. one day, you're gonna sit down and congratulate yourself. you will smile and say it was hard but you made it.
450. just because you would do it for them doesn't mean they would do it for you.
451. if they wanted to, they would because when you wanted to, you did.
452. set a goal and take it as a direction, not something you must achieve; then you will work more efficiently and enjoy the progress.
453. you have absolutely no idea how beautiful you are in my eyes.
454. eat good, drink good, feel good, it's all good. feel like limbo, enjoy the tempo of your life.
455. it's okay to not know how to put your feelings into words. 
456. it's okay. it will be okay. you're okay. you will be okay.
457. it's okay to feel lost. you're not behind, you're just on your own path.
458. maybe living your best life just means slowing down enough to see how good it already is.
459. your death will come on an ordinary day, in the middle of unfinished plans, and the world will continue without you. so live a little more.
460. the most dangerous form of blindness is believing that your perspective is the only reality.
461. the magic in your childhood wasn't because you were a child, it was because you were living in the present.
462. the way you speak to yourself matters.
463. be kind to yourself. you deserve it.
464. talk to yourself like someone you love.
465. love yourself the way you wish they did.
466. don't lose belief in yourself, you are so deserving.
467. i hope you never forget how many beautiful things there are about you.
468. you are loved no matter how you feel.
469. you still haven't met all of the people who are going to love you.
470. sometimes people pretend you're a bad person so they don't feel guilty for how they treated you.
471. i hope you know that even when i'm not around, i'm always rooting for you.
472. did you drink water today or just matcha?
473. a beautiful thing is never perfect. you are not perfect and you are still beautiful.
474. what's coming is better than what's gone.
475. don't ruin your beautiful soul to fit into an ugly society.
476. dear you, who cried yourself to sleep and still got up and chose yourself in the morning, i'm so proud of you.
477. stop shrinking yourself just to make someone else feel whole.
478. don't lose yourself, okay? i know it's hard, but you are going to be okay. don't lose yourself to all of this stress. you are okay, you are you and you are going to be just fine.
479. you don't have to be where someone else is to be exactly where you need to be. take your time, take a breath, keep going. this life is yours. you will never be late in life, it is your life.
480. you can love the ocean, but that doesn't mean you have to drown in it to prove to people that you do.
481. people don't always treat you the way they feel about you. sometimes they treat you based on the state of mind they're in. they will unintentionally hurt you because they're at war with themselves and suffering with things that have nothing to do with you.
482. we all have two lives. the second begins when you realize you only have one. live right now, because you do not know when you won't have any more time.
483. i hope you fall in love with being alive.
484. kill the urge to be chosen. choose yourself.
485. you are never too much and you are always enough.
486. you spend most of your life inside your head. make it a nice place to be.
487. in a world with a million choices, i hope you choose your own happiness first.
488. such a privilege to have a good heart. everything good comes back to you, multiplied.
489. please live for yourself. don't forget this life is yours, not somebody else's. live beautifully, love vibrantly and celebrate to the fullest. dance for yourself, sing for yourself. be kind to yourself.
490. i've seen your heart and it is very pretty. it would be a shame if you didn't show it off more, i bet the world would appreciate it even more than me.
491. you're not too much. you're just not for everyone.
492. thinking about it fifty times won't change what happened once.
493. just because something feels different doesn't mean it's bad. in fact, if you know the familiar thing didn't work, it's probably a better idea to try it differently.
494. you can sympathize with the blind who never get to see daylight, with the deaf who never get to hear the melodies of nature, with the mute who cannot give voice to the deepest cries of their souls. yet, you show no pity for the blindness of your heart, the deafness of your soul, or the silence of your conscience.
495. some people carry a different kind of light. you don't see it in their eyes or their smile. you feel it, in the way everything becomes a little more beautiful when they're around. you are one of those people.
496. when your head gets mean to you, come stay in mine a while. you've only ever been loved in here.
497. if you're sad, i won't tell you to have a good day. instead, just simply have a day. stay alive, feed yourself, drink lots of water. don't give up on yourself just yet, things will get better soon.
498. you are not hard to love, you just have a big heart and sometimes people can't handle that.
499. rain keeps pouring, tears sprout mushrooms, but the sun is gonna dry it all up.
500. this life is your garden. you decide what gets to grow and what gets to stay.
501. be so completely yourself that everyone else feels safe to be themselves too.
502. when you take a picture of the moon, you never say the moon is ugly, instead you blame the camera for not capturing how beautiful the moon really is. so whenever you doubt yourself, remember, it's never you that's lacking, it's just that some people can't capture your true beauty.
503. you can be mad as a mad dog at the way things went. you can swear and curse the fates, but when it comes to the end, you have to let go.
504. confidence isn't thinking everybody will like you. it's realizing they don't have to.
505. years ago you had problems you don't even remember, but it seemed like such a big deal at the time. and yet here you are. this too shall pass.
506. make your heart the prettiest thing about you.
507. choose a day to rest or your body will choose one for you.
508. anything that lights the spark in you is worth a little bit of time every day.
509. you still have so many years to meet so many people you never knew you could love and be loved so much.
510. you will never speak to anyone more than you speak to yourself in your head. be kind to yourself. always.
511. love the parts of you that no one claps for.
512. healing is complicated. you might feel hurt, lonely, empty, but you are doing beautifully.
513. if it's been hard lately to believe in something good for yourself, don't worry. i believe so many good things and so much light are coming that you don't know about yet. you don't have to believe any of that today, but i've got enough belief for both of us.
514. you don't have to round out all of your rough edges so that your touch does not sting people. just be yourself and people will find their ways to be with you.
515. Alice had to fall before she could reach Wonderland. so stand up and keep going if you fall, even a million times.
516. some days hurt, some days heal. no matter what, keep going.
517. life might not go the way you planned, and that's okay. just learn to accept things and trust the timing. everything happens for a reason.
518. stay positive and make the best out of what life threw at you. 
519. i hope you never forget that you're deserving of a life that feels like endless sunshine and loveliness.
520. i hope you never forget that though some seasons were marked by grief and pain, there's still a world of love and light you're yet to gain.
521. i hope you never forget that somewhere, someone is smiling at the thought of how far you've come and how much further you'll go.
522. i hope you never forget that you yourself are worthy of the same love you give in abundance to the people around you.
523. i hope you never forget that your existence is a gift to this world that keeps on giving.
524. what is ahead of you is worth living for.
525. your worth does not depend on someone else's opinion.
526. life will ebb and flow but you are worthy of the highs and strong enough for the lows.
527. there is not a day you go unheard. there is not a night you are unseen. i want to reach into the dark and light of you and love both.
528. you deserve to be loved. not liked, not lusted after, not settled for, but loved.
529. we have said goodbye before. so, i suppose it stands to reason. we might say hello again.
530. you don't have to be fully healed to give or receive love, to go after that dream, to get to that next level. healing is a constant state.
531. you're the most permanent thing in your life. choose you, always.
532. you are not overreacting. we all have different sensitivity. if it hurts, it hurts.
533. it's okay to be alone sometimes. to be alone doesn't mean to be lonely. it means the mind is not influenced and contaminated by society.
534. be enough for yourself first. the rest of the world can wait.
535. you deserve to be loved without having to hide the parts of yourself that you think are unlovable.
536. allow yourself to be proud of yourself and all of the progress you've made. especially the progress that no one else has seen.
537. if today, all you did was hold yourself together, i am proud of you.
538. be kind to yourself today. there were enough days you weren't.
539. be open to learning, unlearning, and relearning.
540. may your life surprise you with things you didn't know you were missing.
541. take your time, catch your breath and then get back up. you don't have to rush your way back to yourself.
542. maybe you don't need a five-year plan. maybe you just need to know what feels right for the next five minutes.
543. silly you for not seeing how much light you carry.
544. be patient, sometimes the wait is longer because the blessing is bigger.
545. i hope you know your presence is a gift in so many people's lives and you matter.
546. mistakes help guide you to the right path, they don't define who you are.
547. you will lose yourself more than once. you will find yourself more than once. 
548. don't downgrade your dreams to match your reality. upgrade your faith to match your vision.
549. some seasons won't give you much to celebrate, but they'll give you plenty of reasons to grow.
550. you don't have to match anyone else's rhythm just to prove you're moving.
551. life won't always feel light, but you'll always find a way to carry it.
552. you won't always know where you're heading, but trust the parts of you that keep walking.
553. not every beautiful thing in your life needs an audience to make it meaningful.
554. you don't have to bloom loudly, some of the most beautiful things grow in silence.
555. a lot of beautiful things are waiting on roads that didn't make sense in the beginning. so if all you can do right now is take one more step, take it gently.
556. keep being the person who gives life one more chance. one more try. one more step. one more sunrise where you decide not to quit on yourself.
557. if you need a moment, take it. the things meant for you will still be there.
558. you are allowed to put things down. the worries. the expectations. the pressure to have everything figured out. the belief that you must keep going at full speed no matter how tired you are.
559. the things that once broke your heart, tested your strength, and made you question if you'd ever feel okay again will become quiet reminders of how far you've come.
560. some storms arrive not to ruin you, but to teach you how strong your roots are.
561. even on your slowest days, you are still becoming someone worth meeting.
562. some versions of you are still being built in silence, in slow mornings, in tired nights, and in the days that feel like nothing is changing at all. 
563. you don't have to earn your pause, you're allowed to breathe without proving anything.
564. rest isn't a reward you win after pushing yourself to the edge. it's something you deserve simply because you exist.
565. the path ahead may be uncertain, but so were the steps that brought you here.
566. you don't have to carry the whole world today. just carry yourself a little further.
567. progress doesn't always roar. sometimes it shows up as a whisper that says: "just a little more. you're doing better than you think." and that small distance you cover today, it still counts, it always does.
568. not every day is about lifting mountains. some are about taking one steady step, then another, even if your hands are full and your heart feels tired.
569. you are allowed to pivot without calling it failure.
570. may your good heart be in good hands.
571. please never stop talking passionately about the things you love.
572. i hope life gets really good for you. i hope your happiest days are still ahead of you. i hope the things you're working toward become things you're proud of.
573. i hope one day, you look around at the life you've built and realize it's everything you once wished for. keep going. you deserve to see that happen. 
574. i see every effort you make even when no one notices. i'm proud of the strength you carry and the passion you put into everything you do. i'll always be right here cheering for you.
575. if someone likes you, you will know. fill your own cup and let them fall in love with you with the overflow.
576. may you never become so busy surviving that you forget to notice the sky, nature, your surroundings.
577. it's okay if today was just about getting through it.
578. keep the sun in your heart.
579. life is going to work out perfectly. all the right things are going to happen. all the right people are going to come, and all the wrong people are going to leave.
580. i hope you know that your presence makes someone's life brighter. your laugh, your energy, the way you care. it all matters more than you realize.
581. certain people or situations can make you question yourself sometimes. they can make you wonder if you're too much, not enough, difficult to love, easy to forget. but someone else's inability to recognize and hold your light doesn't make it any less bright.
582. it's fine to fake it 'til you make it, 'til you do, 'til it's true.
583. don't abandon your feelings and boundaries just because you're afraid of disappointing people. you deserve their respect too.
584. i hope one day you meet yourself through another soul and see how lovely and kind you really are.
585. your potential is endless and your ability is infinite, you can be anything and everything you want.
586. you are loved, you are adored. don't forget that.
587. there is so much still left to live and experience. things can get better. things will get better.
588. sometimes you get so caught up in the pressures of growing up, working hard and facing the real world that you forget the simple joys that made you who you are.
589. you deserve the biggest hug for surviving alone in silence. i'm so proud of you. thank you for choosing life again and again. thank you for existing. you've got this.
590. the sun will rise and shine again, and so will you.
591. i hope you never forget how unbelievably loved and cherished you are. i hope that is never something you have to doubt.
592. there are awful people in the world and awful things happen. but wonderful people also exist and wonderful things happen too. and if you focus too much on the negative, you miss all the positive.
593. sometimes not everything pans out the way you want it to. it makes you confused, sad, pissed at the world. absolutely be that for a second, or a day, or a month. but do not let it consume you.
594. i'm proud of you. i'm proud of your progress. i'm proud of your setbacks. i'm proud that you're still trying, still fighting.
595. the way some people treat you or criticize you doesn't determine your worth, your value, your intrinsic purpose as a human being.
596. everything will be okay in the end. if it's not okay, then it isn't the end yet. don't give up on your dreams, your ambitions and your goals. 
597. i know you are strong, much stronger than you think you are. you can do everything alone as you always do. but if you need someone to listen, i'm always here.
598. i will forever be proud of you, because you are trying your best every single day.
599. you are pretty, you are strong, you are smart, you are courageous, you are kind, you are loving, you are funny, you are bold, you are awesome. you are so much more than those words.
600. may you be a magnet for miracles, kind people, great energy, and a thousand happy moments.
601. you don't have to be everyone's favorite person to live a life you love.
602. i know you are doing your best to grow even when the light is dim and the night feels long. keep being brave, you wildflower.
603. no one's lived your life. no one's felt your pain. no one knows why you're exactly the way you are. only you know yourself and only you live your own life.
604. stop listening to voices that don't matter. their words don't define you. you are strong, loved, and worth more than they'll ever understand.
605. anything you lose by being real is fake. don't lose your true self just to blend in, adapt instead.
606. nothing is embarrassing. everything is figureoutable. there's no comparison. the best is yet to come.
607. you are never late in life, it's your life.
608. there's no audience to impress, no people to please, no applause to chase. do everything for yourself. don't compare your journey to others.
609. you don't know how long you've got, or how long you've got with the people you love. so chase what matters, say the thing, take the risk, love people properly.
610. stop waiting for a better time to live. this is the time. waste no more time. live your life.
611. i hope you always remember that you are allowed to be a work in progress and still be proud of yourself.
612. i hope you never become so busy surviving that you forget to enjoy being alive.
613. i hope, no matter how life changes, you never lose the little spark that makes you you.
614. you are never meant to shrink yourself just to fit into someone else's world.
615. if you overthink, overthink the endless blessings and the most beautiful outcomes.
616. you don't need to be flawless to be worthy of someone else's love, of your own love. you are enough.
617. when no one notices how hard you're trying, i do, i'm forever and always proud of you.
618. for all the little things that took everything you had. more than anyone will ever know. i hope you give yourself a little hug for how far you've come.
619. i do have hope that there's something beautiful and unimaginable unfolding in your life, even if you can't see it.
620. please never let a soul on this earth make you feel like you aren't enough.
621. keep your heart alive, you deserve to do that for yourself.
622. don't forget to have fun. none of this ultimately matters.
623. keep in mind that no one can love you as much as you can. if you fall in love with yourself first, flaws and all, you will be able to exude beauty, kindness and love to others.
624. keep on going, keep on living, keep on loving, keep on believing. there is still time to become everything that you want to be.
625. never let the ugliness of the world kill the beauty inside you.
626. you will bloom if you take the time and have the patience to water yourself.
627. life will be okay again and you will feel like you again.
628. if your version of happiness looks different from everyone else's, let it. you're allowed to live a life that makes sense to you.
629. if your world feels dark right now, i hope you find a way to switch on the lights.
630. i hope yesterday reminds you how strong you were, today proves how capable you are, and tomorrow tells you how fantastic you can be.
631. you don't deserve any of the bad things that happened to you, so don't blame yourself for the trauma you carry.
632. you are not a lot, you are perfectly fine as you are. it is wonderful to be around you.
633. you've been surviving but you deserve to live too.
634. life has a funny way of introducing you to happiness when you least know where to look.
635. one day, the things you're wishing for will simply become part of your everyday life.
636. not every dream needs a timeline, and not every beautiful thing needs to happen right away.
637. you are not the love that you receive, you are the love that you give.
638. kindness is not wasted, even if it's not returned. thank you for always being kind to me, to everybody you meet, and to the world.
639. i hope only the kindest things come your way and i pray for nothing but the best for you.
640. you owe yourself the love you so freely give to others.
641. the little you you used to be is so proud of the grown up you right now.
642. do the things that will make the future you think, "i'm so glad i did that."
643. you can go anywhere you like as long as you don't leave yourself.
644. your parents won't see you grow old. your partner never knew you as a child. your children won't remember you young. you are the only person who will witness every version of yourself. just you and only you know your true self and understand you.
645. i know you hide when it hurts, but just so you know, if we laugh together, you'll never cry alone.
646. you're not too much, you're not too emotional, you're not too sensitive, you're just real. you feel things deeply, and that's not a flaw, it's a gift.
647. don't ever apologize for how you feel. people who are worth your time will appreciate how much you care.
648. you don't always have to be strong. it's okay to let the tears fall, to not have everything together. it's okay to be broken. you don't have to fix everything immediately.
649. don't compare yourself to others. flowers are pretty, but so is the sunset. yet they look nothing alike.
650. if the most basic simple thing makes you smile, let it be and enjoy it. you are allowed to enjoy something simply because it makes you happy.
651. i'm proud of you for smiling through pain, for being kind even when the world isn't, and for doing your best even when no one notices.
652. i'm proud of you for being a good person, for having a gentle heart, for doing a good job, and for not giving up.
653. never apologize for talking too much about what you love. never think they don't matter, they matter because they matter to you.
654. as long as you keep discovering yourself, there's always more to love about who you are.
655. i hope you never lose the softness in your heart, no matter how hard life gets.
656. regrets and failures from the past are lessons to learn from, not a punishment you have to keep living with.
657. let your past teach you to forgive yourself, just as you forgive others.
658. i hope everything you have been through teaches you to grow and mature without being too hard on yourself.
659. you must learn to enjoy life without needing an audience to see that you are enjoying life.
660. let your mistakes teach you that you are human, and that you are not expected to be perfect.
661. you don't even realize how much you matter, there are people in your life who smile a little more because of you, who feel a little lighter when you're around. you might not see it, you might not feel it, but that doesn't make it any less real.
662. there are days when you're the reason someone doesn't give up. just a conversation, just your presence, just you being you was enough to keep someone going.
663. sometimes it feels like nobody notices you, like you're not appreciated, like you don't mean as much as you give. but that's not the truth. you are valued, you are needed, and you are loved. even on the days you don't feel like it.
664. i see the kindness you show, your patience, your tenderness and the space you create for people to be themselves around you. you are the most beautiful soul i have ever seen.
665. even when you're tired, you're still beautiful.
666. let yourself lean on yourself and let your torch light up your path.
667. keep going because you still have a story to write. keep going because your dreams are waiting. keep going because life can show you amazing things and you can do a lot of good. keep going, because it's worth it.
668. there are three simple rules in life: if you don't go after what you want, you'll never have it. if you don't ask, the answer is always no. if you don't step forward, you'll always be in the same place.
669. sometimes, you have to be defeated to be undefeatable.
670. instead of feeling confused about why certain things didn't work out, i hope you find acceptance for how things unfolded, because maybe everything that happened to you has been leading you to your true destiny.
671. you are appreciated and you deserve the same kindness you give everyone else.
672. your presence matters more than you know and your smile is prettier than you think.
673. you are doing better than you think you are. just take one step at a time, don't rush yourself to figure everything out all at once.
674. you are an incredible, amazing human being. you've got a great smile and your smile cheers people up.
675. if no one sees how hard it is for you to keep going, i see you and i'm proud of you.
676. of all the lives that exist, i am so happy to exist in yours.
677. i hope you always remember how important you are to me and how thankful i am to have someone as special as you in my life.
678. i'm so grateful our paths crossed in this great big world. life feels a little more magical with you in it.
679. some days you don't fix life. you just sit with it and let it pass, like a sunset.
680. i will always celebrate you and your wins.
681. life is slowly bringing together little pieces of a story, and you don't know yet how beautiful it could be.
682. it doesn't have to make sense to anyone else if it makes you happy.
683. if everything feels so heavy lately, here is a hug. if everything is fine, i still want to give you a hug for just being you.
684. if it makes you happy, take the risk. worst case, you learn. best case, you change your whole life.
685. please take care of your whole self. not just the strong version you show the world. but the tired heart behind it. the one that smiles while carrying storms. the one that gives so much and forgets to keep a little love for itself.
686. your kindness has warmed and healed hearts without your knowing. you are changing lives just by being who you are.
687. you have no idea how loved you are. you have no idea how much you matter, no matter how much you have left to give.
688. i hope the world you are living in never ruins your beautiful smile, no matter whether it's good or bad to you.
689. on the days you forget your own beauty, your eyes, your strong heart, let me remind you.
690. you gave today your best, and i believe in you for tomorrow, too. i'm proud of your courage and the effort you keep making.
691. life is too short to be constantly at war with yourself.
692. you are capable of more than you allow yourself to believe.
693. you're not too much, and your feelings are never a burden.
694. i don't think you realize how much your existence means to the people around you. you don't have to be funny, helpful, strong, or happy all the time to deserve a place in someone's life. i'm glad you're here, and i hope you never forget that.
695. you don't need everyone to believe in you. you just need to stop being the person who doubts yourself.
696. i hope you know that you don't have to do anything special to be appreciated by me. you don't always have to make me laugh, cheer me up, or be there when i need you. i appreciate you even in the quiet moments, when you're tired, when you're not feeling your best, and when life feels a little too heavy.
697. not everything you love is meant to be held, not everything you admire is meant to be yours. sometimes love isn't possession, it's presence, it's appreciation without expectation.
698. i have nothing to offer you, but i pray for you, love your smile, and embrace your sadness.
699. you are important. you are loved. you are worthy. you are never alone. you deserve kindness, respect, and a love that makes you feel safe. never forget how valuable you truly are.
700. it's okay to cry when you don't know how to handle things. whatever happens, everything will be alright. you are allowed to release your emotions, you're human, and tomorrow is another day.
701. thank you for working so hard. you deserve to be loved, valued, and cared for just as much as you care for everyone else.
702. you will find rest and all the goodness this world can offer, because love and hard work always return to you in extraordinary ways.
703. whatever your decision in this life is, let it bring you peace. life is far too short to live in constant tension.
704. may your day begin and end with a smile on your face, peace of mind, love in your heart and happiness in your soul.
705. every situation in life is temporary. so when life is good, make sure you enjoy and receive it fully. when life is not good, remember that it will not last forever and better days are on the way.
706. i hope you find a little peace in the middle of all the dreams you are working hard to achieve.
707. how amazing and brilliant you are for fighting silent battles and still putting one foot in front of the other.
708. i know some days are tough, but so are you. you're still awesome even on the rough days.
709. i hope life gets a little easier for you soon. i hope something good finds you on the days you are tired of being strong.
710. i hope you find happiness that doesn't need to be loud to feel special. even the little happiness can cheer you up.
711. i hope you embrace all your flaws. along the way of improving and completing yourself, you don't lose your true self. 
712. a bright life or an ordinary life, they are both precious as long as you live fully and you are happy with every choice you make.
713. please never dim who you are in an attempt to be liked by everyone, those who matter will love you at full brightness and everyone else can adjust.
714. in case you're wondering, there are people who will love all the things about you that others made you question.
715. you are not too much, your heart is golden and all the right people will love you for every version of you.
716. doing it for little you who didn't think you could. impress the little you.
717. i hope on the days you feel like you're barely surviving, you remember you have moments coming where you won't believe how alive you feel.
718. be kinder to yourself, braver with your dreams, and much less bothered about the people who don't get you.
719. you deserve to be celebrated in everything you do, no matter whether it's a win or a loss. you give it a try and that is the important part.
720. you don't have to wait for the big milestones to be proud. i know you are doing your absolute best to hold it all together. i'm proud of you.
721. there are moments where you want to give up, but you don't. you keep showing up, keep pushing through the pain, through the doubt and through the silence. all of that deserves to be acknowledged. thank you for being strong.
722. you know butterflies can't see the color of their wings, but we can see how beautiful they are. likewise, you might not think you're good enough but others can see how special and amazing you are.
723. don't think that because you have no one to reassure you so you start staying silent and keeping all of your emotions inside you.
724. how incredible you are to carry the mental load, the emotional weight and all the little details it takes to keep life running, and somehow you still show up every day with so much love and grace.
725. your life is not yours if you always care about what other people think.
726. it's okay to make a big deal out of things that feel big to you.
727. you don't need others to agree to feel good about what you're doing.
728. you are worth keeping, worth committing to, worth making a priority, and worth loving.
729. life isn't happening to you, it's happening for you. your challenges are there to trigger your growth.
730. everything becomes extraordinary when you feel gratitude for every little thing that happens to you.
731. the path ahead may be uncertain, but so were the steps that brought you here.
732. i don't ask or want you to be tough. you're not tough, you are strong and resilient.
733. you can never lose if the goal is to experience.
734. you don't have to rush to become a better version of yourself, to collect all unfinished pieces of your life. there are some days you just need to slow down and enjoy the moment you are in.
735. if today you just want to eat good, sleep well, sit still and do nothing, then just let it be.
736. if you fall, i'll pick you up. if not, i'll lie down with you.
737. it has always been hard, but you have always been brave. and that's why you've gotten this far.
738. some days you move forward, other days you slow down to catch your breath. they are both progress.
739. you don't have to try to force an answer out of something that needs more time.
740. let yourself fall if you must, the person who you are becoming will catch you and hold you in their arms.
741. there is no shame in emotion. even the earth cries so its flowers can grow.
742. if today is not as you expected, then tomorrow is a new day with no mistakes in it yet and there are so many fantastic things waiting to be written by you.
743. all the pain you suffer and all the tears you wipe off silently are not the evidence of weakness, they are proofs that you have hopes, you have dreams and you have courage to go for it.
744. remember this is your first time on earth so you might feel overwhelmed and lost. it's okay to be like it. everything is going to be okay, take your time.
745. i hope you never spend so much of your life trying to be understood that you forget to understand yourself.
746. i hope you become someone your younger self would feel safe with.
747. i hope you never become a stranger to the softer version of yourself because the world was unkind to you.
748. i hope you never feel embarrassed about how deeply you care.
749. i hope you learn to appreciate life while it is happening, not only when it becomes a memory.
750. i hope, when life eventually asks you to let go of everything, you can say that you were here. not merely existing, not constantly waiting for something better, but truly here. loving people, making mistakes, witnessing beauty, and allowing yourself to be human.
751. how pretty you are when you keep striving, step by step, becoming a version that you want to be.
752. be your own therapist, not everyone can understand you.
753. taking care of yourself at your worst is the bravest thing you ever do.
754. may your success be louder than your pains, doubts, and struggles. 
755. i pray the life you're building is everything you once cried for.
756. i hope you know how much of an incredible person you are. even if it doesn't always feel that way.
757. if you're making little you proud and giving older you memories then you are doing okay.
758. getting things wrong is a really standard part of life, to get things right you have to get them wrong first.
759. you have big dreams because you're capable of achieving them.
760. there is nothing and no one worth holding yourself back for.
761. you're someone worth celebrating, loving, believing in, and cheering for. 
762. you don't have to be proud of where you are to be proud of yourself for making it where you're standing.
763. everything heals. your heart and mind heal. your wounds heal. your happiness is always going to come back. bad times don't last.
764. i hope you know how wonderful of a human you are. even if you don't always feel like it.
765. you deserve to be loved in the seasons you shine and the seasons you silently struggle. even when you can't find the words, you deserve to be seen, heard, and understood.
766. one day there will be no tears on your pillow. if there are, they are only tears of joy.
767. the real you isn't your condition, the real you is the sum of everything you have experienced, the loss, the joy, the sadness, the heartbreak.
768. i don't completely know you, but i know that you are a good person with a soft heart and a kind soul.
769. maybe you should stop overthinking and just trust the way life happens.
770. you are you. you love yourself, even if no one loves you anymore.
771. the purpose of the past can be condensed down to one thing: understanding what you couldn't see while you were living it. you can't change what you knew then, but you can take responsibility for what you know now.
772. a function of a human being is to live, not to exist. you shouldn't waste your day just to prolong people around you. use your time and live your life. don't waste it.
773. no one can fully understand you. they are not supposed to. it's your vision.
774. what you acknowledge is necessary, what you believe is more important, but who you decide to become is the most indispensable.
775. remember the reasons why you started and don't forget why you keep moving forward. 
776. build yourself to be a home for your own.
777. please grow as you are, it would be a pleasure to get to know you, again.
778. thank you for always being you.
779. you don't need to turn everything you love into something productive for it to have a purpose to be loved.
780. the little things you do every day are shaping the life you're going to be living tomorrow.
781. the direction you thought your life would take isn't necessarily the direction you're meant to keep following.
782. you're allowed to change your mind about who you are, even if other people still see the old version of you.
783. sometimes you can go through the same situations over and over again until you finally decide you want to do things differently. please don't punish yourself for taking your time to figure it all out, and be sure to forgive yourself for the mistakes you made while you were growing.
784. people rarely have the same heart and mindset as you, so sometimes they can't feel you or understand how you feel.
785. don't mistake the little you see of someone else's life for the entirety of it. there's no need to measure your life against theirs. you're doing well in your own way.
786. give yourself the time and attention you so often give to others.
787. you are the biggest role model to yourself, so love yourself more, respect yourself more.
788. love appears in your life more than you know, unbeknownst to you. it's among the words of people who care for you, in the actions you take, and between the people who love you and whom you love.
789. somebody loves everything you hate about yourself.
790. when you really think about it, you are just a temporary person, in a borrowed world, learning how to be alive and to enjoy being alive.
791. if you don't believe in yourself, trust the people who believe in you. i believe in you.
792. sometimes you win the battle, sometimes you build character. no matter what, you still win in some way.
793. remember to live even when life hurts.
794. whenever you see yourself less pretty, remember that your face and your body are the results of love from hundreds of generations passed down to you.
795. realistically, in a hundred years, no one will remember you existed. life should be just about living your bliss and finding things that make you happy while you are living.
796. you deserve peace and fun and sweet things in your life.
797. you don't have to be good at everything you try. some things can simply make you happy.
798. i hope you never stop believing in beautiful things.
799. somewhere between growing and becoming, don't forget to enjoy being you.
800. you don't have to turn every interest into a talent, enjoying it is enough.
801. you can be proud of yourself without having to prove anything to anyone.
802. not every beautiful chapter begins with knowing what you're doing.
803. as long as you dream, there's more to discover in your life.
804. keep the things that make your world feel a little more colorful.
805. don't let the fear of being different stop you from living a life that feels familiar to your heart.
806. nothing in this world can hurt you more than your own thoughts, and nothing can heal you like they can.
807. stop apologizing just because you have emotions.
808. your future needs you way more than your past does.
809. maybe you don't realize how good you're doing because you keep raising the bar.
810. if you don't speed enough time getting to know yourself, you'll end up absorbing everyone else's definition of you.
811. if anyone is magically going to appear and suddenly make your life better, just know that person is always going to be you.
812. if you're ever feeling down, put your hands on your heart and feel it, it's the sound of cheering you.
813. sometimes it takes longer than what you planned, but never give up, never let desperation change your destination.
814. in order to love who you are, you must not hate the experiences that shaped you. the mistakes that you've made and the hardship that you've faced is exactly what makes you the person that you are today.
815. life doesn't always get easier, you just get better at carrying it.
816. may good things always be around you.
817. be so rooted in yourself that nobody's absence or presence can disturb your peace.
818. your mind is your home, make it safe, make it calm, make it kind.
819. i hope you believe that you can still make a beautiful life for yourself even if you lost many years of it to grief, or darkness, or a wound that wouldn't close.
820. you can't force someone to see that you're a blessing. sometimes you just gotta let them miss out.
821. let it hurt for a while, and then let it become a beautiful flower in the garden of your growth.
822. you're so unique and your face is so pretty. don't look like anyone, you're not just anyone. you'd rather be a nobody than to be like everyone.
823. push yourself because no one else is going to do it for you.
824. make your heart the prettiest thing about you.
825. you are the greatest project you are working and will work on. restart, reset, refocus as many times you need. just don't give up.
826. i hope you always love with your whole heart, even when nobody else understands why.
827. if your version of happiness looks different from everyone else's, let it. you're allowed to live a life that makes sense to you.
828. may your life fulfil a scandalously amout of joy even when being alone or when you are surrounded with people you care and love.
829. you might feel clueless and unsure but lets all continue and see where the future brings you.
830. may this next chapter bring you closer to the life that feels like your own.
831. i hope that every day passes, you treasure the existance of yourself on this world a little bit more.
832. i hope the world admires you as much as i do.
 



[Chúc Mừng Sinh Nhật!] | Hoàng Thảo My | anh chúc em thật nhiều sức khỏe, chúc em luôn giữ được nụ cười trên môi, chúc em đi trên những con đường đầy hoa mà em chọn, và chúc mọi điều tốt lành đến với em | <3 (December 9th)

[Happy International Women's Day, gorgeous!] | be the brightest blooming flower today. | <3 (March 8th)

[Happy Vietnamese Women's Day, princess!] | you look pretty as always. | <3 (October 20th)

[Happy Vietnamese Teacher's Day!] | thank you for training and teaching new generations and preparing them for life. | <3 (November 20th)

[Christmas Eve] today! | Santa is checking his list one last time tonight. don't worry, you're definitely on the nice one. also keep yourself warm. (December 24th)

[Merry Christmas!] | wishing you a christmas filled with little joys and i wish you peace, endless happiness, good health, and everything your good heart hopes for. (December 25th)

it's [New Year's Eve!] | before this year ends, i wanna tell you: | thank you for helping me, thank you for being there, thank you for listening, thank you for understanding, thank you for believing, thank you for showing up, thank you for making life feel a little lighter. (December 31st)

[Happy New Year!] | i wish you health and success. i wish you all the happiness in the world. i wish you nothing but the best in life. (January 1st)
`;

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DAY_MS = 86400000;
const dayNumber = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY_MS);   // counts whole days, whatever the clocks do
const dayKey = (m, d) => `${m}-${d}`;
function readNote(text) {               // "[Merry Christmas!] | hope ..." -> its lines, and the [marked] stretches of each
  const lines = [], marks = [];
  let open = false;                     // inside [ ] (it can go on past a "|")
  for (const part of text.split("|")) {
    let line = "", from = 0;
    const m = [];
    for (const c of part.trim()) {
      if (c === "[") { open = true; from = line.length; }
      else if (c === "]") { if (open) m.push([from, line.length]); open = false; }
      else line += c;
    }
    if (open) m.push([from, line.length]);
    if (line) { lines.push(line); marks.push(m); }
  }
  return { lines, marks };
}

function readMessages(text) {           // the numbered messages, and the dated ones by day
  const daily = [], dated = {}, ids = new Set();
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || /^added\s/i.test(line)) continue;   // ("added" lines aren't needed any more)
    const n = line.match(/^(\d+)\.\s*(.+)$/);                                       // "12. ..."
    if (n) {
      if (ids.has(+n[1])) console.warn(`messages.js: two messages have the number ${n[1]} - give each its own`);
      ids.add(+n[1]);
      daily.push({ id: +n[1], note: readNote(n[2]) });
      continue;
    }
    const d = line.match(/^(.+?)\s*\(\s*([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s*\)$/i);   // "... (December 25th)"
    const month = d ? MONTHS.indexOf(d[2].toLowerCase()) + 1 : 0;
    if (month) dated[dayKey(month, +d[3])] = readNote(d[1]);
    else console.warn("messages.js: this line has no number and no date, so it is left out:", line);
  }
  return { daily, dated };
}
const NOTES = readMessages(MESSAGES);
if (!NOTES.dated[dayKey(BIRTHDAY[0], BIRTHDAY[1])]) console.warn("messages.js: there is no message for her birthday");

function mix32(x) {                     // scrambles a 32-bit number (murmur3's finalizer)
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}
const yearSeed = (year) => mix32(Math.imul(year, 0x9e3779b1) ^ 0x2545f491);   // a random seed for each of her years
// where a message comes in that year's order: random, but it only depends on the year and the message's
// number - so adding, removing or editing other messages never moves it
const rank = (year, id) => mix32((yearSeed(year) + Math.imul(id, 0x27d4eb2f)) >>> 0);

const FIRST_YEAR = 2026;                // her first year with the bouquet: from her birthday in 2026
// the days before that birthday (until Dec 8, 2026) use the messages the site had then, #1-#592, and the special
// days it had then - so adding messages or special days doesn't change those days either
const BEFORE_FIRST_YEAR = 592;
const BEFORE_FIRST_YEAR_DAYS = ["12-9", "12-24", "12-25", "12-31", "1-1", "3-8", "10-20"];
function datedIn(year, notes) {         // the dated messages that count in that year of hers
  if (year >= FIRST_YEAR) return notes.dated;
  return notes.datedBefore || (notes.datedBefore =
    Object.fromEntries(Object.entries(notes.dated).filter(([key]) => BEFORE_FIRST_YEAR_DAYS.includes(key))));
}
const herYear = (y, m, d) => (m > BIRTHDAY[0] || (m === BIRTHDAY[0] && d >= BIRTHDAY[1]) ? y : y - 1);   // the year of hers that day is in, by the birthday it began on

/* Which messages there were on each birthday. Each birthday's list is looked up once on GitHub - this file as it
   was at the end of that day in her time zone - and then remembered on this phone or computer. Until a birthday
   has passed, or without a connection, the messages as they are now stand in. */
const MESSAGES_PATH = "web/js/messages.js";
const POOLS = {};                       // year -> the numbers of the messages there were on her birthday that year
const birthdayEnd = (year) => new Date(Date.UTC(year, BIRTHDAY[0] - 1, BIRTHDAY[1] + 1) - HER_TIME_ZONE * 3600000);   // the midnight after it, hers
const poolKey = (year) => `bouquet ${GITHUB_REPO} ${year}`;
async function fetchPool(until) {       // the message numbers in this file as it was on GitHub at that moment (null: no file yet)
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/commits?path=${MESSAGES_PATH}&until=${until.toISOString()}&per_page=1`);
  if (!res.ok) throw new Error(`GitHub said ${res.status}`);
  const commits = await res.json();
  if (!commits.length) return null;
  const raw = await fetch(`https://raw.githubusercontent.com/${GITHUB_REPO}/${commits[0].sha}/${MESSAGES_PATH}`);
  if (!raw.ok) throw new Error(`GitHub said ${raw.status}`);
  const text = await raw.text(), from = text.indexOf("const MESSAGES = `");
  return from < 0 ? null : readMessages(text.slice(from + 18, text.indexOf("\n`;", from))).daily.map((msg) => msg.id);
}
function poolsToLookUp(year) {          // the passed birthdays up to that year's that we don't know yet (after taking what's remembered)
  const missing = [];
  for (let y = FIRST_YEAR; y <= year && birthdayEnd(y) <= new Date(); y++) {
    if (POOLS[y]) continue;
    try { const saved = localStorage.getItem(poolKey(y)); if (saved) { POOLS[y] = new Set(JSON.parse(saved)); continue; } } catch (e) { /* no storage */ }
    missing.push(y);
  }
  return missing;
}
async function lookUpPools(years) {     // find them on GitHub and remember them; true if any was found
  let found = false;
  for (const y of years) {
    try {
      const ids = await fetchPool(birthdayEnd(y));
      if (!ids || !ids.length) continue;
      POOLS[y] = new Set(ids); found = true;
      try { localStorage.setItem(poolKey(y), JSON.stringify(ids)); } catch (e) { /* no storage */ }
    } catch (e) { console.warn(`messages.js: couldn't look up the messages of her ${y} birthday (${e.message})`); }
  }
  return found;
}

function numberedDays(from, to, dated) { // how many of the days from .. to-1 get a numbered message
  let n = 0;
  for (let i = from; i < to; i++) {
    const day = new Date(i * DAY_MS);
    if (!dated[dayKey(day.getUTCMonth() + 1, day.getUTCDate())]) n++;
  }
  return n;
}
function yearPlan(year, notes) {        // that year's messages in their order, and how long each had waited for its turn
  const plans = notes.plans || (notes.plans = {});
  if (plans[year]) return plans[year];
  const [bm, bd] = BIRTHDAY, start = dayNumber(year, bm, bd);
  const days = numberedDays(start + 1, dayNumber(year + 1, bm, bd), datedIn(year, notes));
  const last = year > FIRST_YEAR ? yearPlan(year - 1, notes) : null;
  const known = POOLS[year];            // the messages there were on her birthday (not known yet: all of them)
  let pool = notes.daily.filter((msg) => (year < FIRST_YEAR ? msg.id <= BEFORE_FIRST_YEAR : !known || known.has(msg.id)));
  if (!pool.length) pool = notes.daily.slice();
  const waited = new Map();             // years in a row a message didn't come up (a new one counts as 1)
  for (const msg of pool) waited.set(msg.id, !last || last.shown.has(msg.id) ? 0 : (last.waited.get(msg.id) || 0) + 1);
  const byRank = (a, b) => rank(year, a.id) - rank(year, b.id) || a.id - b.id;
  // the ones that waited longest get this year's days first; then they all go in this year's random order
  const order = pool.sort((a, b) => waited.get(b.id) - waited.get(a.id) || byRank(a, b)).slice(0, days).sort(byRank);
  return (plans[year] = { order, shown: new Set(order.map((msg) => msg.id)), waited });
}
function noteFor(y, m, d, notes = NOTES) { // the note for that day: { lines, marks }
  const year = herYear(y, m, d), dated = datedIn(year, notes);
  if (dated[dayKey(m, d)]) return dated[dayKey(m, d)];   // her birthday, the holidays
  const start = dayNumber(year, BIRTHDAY[0], BIRTHDAY[1]);
  const k = numberedDays(start + 1, dayNumber(y, m, d), dated);   // the days before this one that had a numbered message
  const { order } = yearPlan(year, notes);
  return order[k % order.length].note;   // (more days than messages: they'd start over)
}
function todayDate() {                  // [year, month, day]: today on this phone or computer - or the day in "?date=2026-12-25"
  const q = (new URLSearchParams(location.search).get("date") || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), now = new Date();
  return q ? [+q[1], +q[2], +q[3]] : [now.getFullYear(), now.getMonth() + 1, now.getDate()];
}
const TODAY = todayDate(), TODAY_KEY = dayKey(TODAY[1], TODAY[2]);   // (the music picks its song by it too)
let MESSAGE_LINES, MESSAGE_MARKS, MESSAGE_FX;   // today's note, line by line; the [marked] stretches of each line; their effect
function setTodaysNote() {
  const note = noteFor(...TODAY);
  MESSAGE_LINES = note.lines; MESSAGE_MARKS = note.marks; MESSAGE_FX = NOTE_EFFECTS[TODAY_KEY] || "pink";
}
{
  const missing = poolsToLookUp(herYear(...TODAY));
  setTodaysNote();                      // straight away, with what's known ...
  if (missing.length) {                 // ... and again once the birthdays we didn't know are looked up (once the page is ready)
    document.addEventListener("DOMContentLoaded", async () => {
      if (!(await lookUpPools(missing))) return;
      if (typeof state !== "undefined" && state.started && !state.paused && state.t >= T_MSG) return;   // (not while it's being typed)
      NOTES.plans = {};
      setTodaysNote();
      if (typeof prepareNote === "function") prepareNote();
    });
  }
}
