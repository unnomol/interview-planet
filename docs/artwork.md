# 面试星球插画

## 深色宇宙主题

十篇面经的独立封面采用实拍照片，详见 [照片来源与署名](post-covers.md)。

宽屏主图和登录页背景由内置 ImageGen 生成，使用 Sharp 以原尺寸转存为 WebP，文件随项目发布。新用户的默认头像沿用原版九宫格的 [WebP 版本](../src/assets/avatars.webp)。登录后可以从电脑上传个人照片，自定义头像保存到 `server/data/uploads/avatars/`。页面标题、表单和搜索框由 Vue 渲染，图片均作为装饰使用。

### [广场及个人主页的星环背景](../src/assets/orbit.webp)

```text
Use case: stylized-concept
Asset type: A stunning premium cinematic deep space photograph / science fiction key art to be used as the FULL BLEED background of a desktop website. Image only, no graphics, no writing.
Create an elegant ultra-wide horizontal panorama, 3:1 aspect ratio. Deep navy black velvety outer space, tiny pinprick stars of different brightness, a subtle wisp of violet and cobalt cosmic dust. The singular hero is ONE breathtaking, realistically detailed giant ringed exoplanet on the RIGHT. A spherical blue-lavender gas giant with fine silky swirling horizontal cloud bands and wispy turbulent storms, luminous icy blue atmospheric rim along its upper left curve. A pale lilac sun just behind the planet's upper-left edge peeks out as a sharp gleam, delicately illuminating the curvature. Almost black on its lower right shadow side, a deep three dimensional sphere, rich obsidian indigos. Large sweeping diagonal Saturn-like rings composed of thousands of fine streaks of shimmering icy rock and dust, some darker gaps in the rings, gorgeous lavender, periwinkle and cool white light, clearly sweep from the lower left to the upper right in front of the lower half of the planet, wrapping behind. A very small bluish moon in the distance left of the planet around x=55%, a handful of minute rocky asteroids near the ring edge. A faint volumetric violet-blue nebula stretching behind it on the right. Dramatic, ethereal and very high definition, NASA-like physically credible lighting, beautifully art directed with jewel-like rich indigo/violet colors. Deep black shadows, controlled bloom and crisp sparkling stars. Not a flat diagram, not a drawing, no humans.
Composition CRITICAL: aspect ratio 3:1. Center of the planet is exactly 73% across from the left and 48% down. Planet's globe diameter is about 61% of image HEIGHT. The top of the globe is 17% down, the bottom is 79% down. Hero will be center-cropped vertically into a 4.5:1 strip so keep primary subject in the middle 65% height. Stunning ring arcs across the right side and exits the right edge. Keep entire left 43% dark, subtle, uncluttered negative space deep midnight navy with just tiny elegant scattered stars, perfect for a white headline added later. Fade gently darker near the bottom edge. Artwork reaches all four edges. No UI, absolutely NO text or numbers, no borders, no labels, no logo, no watermark, no typography.
```

### [已停用的面经岗位插画九宫格](../src/assets/topics.webp)

```text
Use case: stylized-concept
Asset type: Matching set of NINE gorgeous professionally art-directed editorial thumbnail illustrations, single 3:2 landscape contact sheet, perfectly regular THREE columns x THREE rows. EXACTLY 9 rectangular images with NO borders, NO spacing, NO grid lines, no frames. All cells are identical size, width 1/3 canvas, height 1/3 canvas. Each image is self-contained, with its main object centered in that cell occupying about 62% of the cell height, room to crop a little at the edges.
Primary request: For a premium dark-mode technology publication with a galaxy theme. Each miniature is a photorealistic, exquisite, three-dimensional glowing GLASS object in space, simple iconic forms, cinematic volumetric lighting, beautiful specular highlights on beveled edges, deep shadows, floating fine glowing dust and little. These are polished high-end Cinema4D studio quality 3D artworks, NOT flat icons. Each background is midnight navy-black tinted with a rich subtle celestial haze matching the color of the object, some fine light trails in perspective and tiny stars. Distinct hues for each one. Silhouettes should be bold, mysterious, legible, almost tactile, carefully minimal on a dark background.
Left to right:
TOP ROW: 1) Glowing three-dimensional open and closing code brackets with slash </> made of luminous beveled translucent violet and cornflower-blue iridescent glass, slight perspective, floating in space. 2) A stack of three cylindrical blue server database disks, dark glass with electric cyan rim lights. 3) Translucent coral-pink glass heart shape resting on a tilted frosted pink UI panel in space.
MIDDLE ROW: 4) Amber orange glass cubes arranged into a Rubik-like cube with separation between pieces, luminous filaments. 5) Beautiful golden yellow and purple translucent fountain pen nib with two Bezier path handles. 6) A glowing blue-green glass sphere made up of connected points and fine arcs, AI neural network.
BOTTOM ROW: 7) Mint illuminated 3D shield with a check mark inside. 8) Two stacked angled blue and violet translucent glass browser window panels, minimal three small dots and a few abstract dashes, no letters. 9) A luminous ice-blue and teal three-dimensional rising bar graph, made of individual thick transparent rounded rods.
No writing, numbers, captions, logos or words in any language. Only requested symbols. Each image fully fills its cell, NO outer border or gaps anywhere. Perfectly even rows and columns.
```

### [登录与注册页的宇航员背景](../src/assets/journey.webp)

```text
Use case: stylized-concept
Asset type: premium ultra-high-quality cinematic science fiction matte painting, 16:9 widescreen wall-to-wall background, no typography, no UI.
A lone small but clearly silhouetted astronaut in a pearl white detailed EVA suit with a backpack seen from behind, standing still on the rocky edge of a jagged dark moon cliff contemplating an extraordinary huge ringed sapphire blue and lilac gas giant suspended in an indigo starry sky, luminous icy rim light, subtle violet nebula and a few elegant scattered stars. A far rocky mountain landscape in layers below the planet. A thin bright beam of sunrise glints by the horizon on the left, catching the edges of the rocks and astronaut's shoulder. The circular gas giant has bands of turbulent clouds and a great arc of thousands of delicate glowing ice particle rings sweeping from lower left to upper right, stunning physically credible planet with shadow facing viewer. Dreamlike expedition, conveying discovery, silence and possibility. Refined cinematic quality, polished realistic photography, deep velvety navy indigo blacks, cool glacial blue-violet glow, no strong whites except small highlights. No clutter.
COMPOSITION: cinematic landscape. ALL key subjects on the LEFT SIDE. Center of planet at x 31%, y 36%, globe diameter 42% of frame height. Astronaut at x 31%, y 68%, spans 18% of height, full body, standing on rock, the figure readable in silhouette with a star-lit sky behind. NO features in the rightmost 40% except tiny scattered stars over very dark empty midnight black space. Right side should fade into near solid dark navy black, negative space for later content. No other people, no buildings. NO letters, NO text, no labels, no logos, no signs, no borders, no watermarks, no UI overlays.
```

## 原版素材

保留原始 PNG 和生成提示词供后续调整使用。

### [星球横幅](../src/assets/planet.png)

```text
Use case: illustration-story
Asset type: wide hero background art for a desktop community website about tech interviews, single full bleed illustration, NO TEXT anywhere.
Primary request: Make an EXCEPTIONALLY charming clean graphic vector-style editorial illustration. Beautiful blue-violet outer space with an orange and cream tabby kitten astronaut sitting weightlessly on a warm golden yellow Saturn-like planet on the right, happily typing on a little open periwinkle silver laptop with a golden star sticker. The original round-faced, cute, expressive cat in a white spacesuit and big circular clear bubble helmet with white highlights, rosy cheeks, bright dark dot eyes, small smile, striped orange tail, tiny lavender accents and white boots. The cat with laptop is the clear large focus. To its left near the middle of the panorama a fun white and coral rocket with yellow flame streaks up diagonally, leaving a looping white dotted flight path. A tiny mint and cyan ringed planet near the right edge. A few charming large yellow four-point starbursts, little white twinkle sparkles and star dots. At the low edges a few stylized puffy lavender cloud banks sweeping upwards, subtle sweeping orbit curves. Dreamy, lively and sunny. Crisp, very polished Japanese stationery illustration, clean dark indigo outlines around objects, bold shapes, soft gradient cel shading, subtle grain. Blue to violet cosmic sky background (#5368ef on left to brighter purple/lavender on right). No black space. Vibrant premium lovable collectible mascot aesthetic. No 3D or photorealism.
Composition is critical: 3:1 aspect ratio extra wide banner, landscape panorama. LEFT 44% IS EMPTY, serene uniform saturated medium blue-indigo background sky with only a few tiny quiet stars, no large objects, no stripes, reserved clean negative space for white text added later. Illustration occupies the right half. Cat centered at x=73%, rocket at x=53%, turquoise planet at x=92%. Website will CENTER-CROP to a very wide, SHORT 5:1 strip. ALL important features must fit within the MIDDLE 55% of canvas height. The very top of helmet starts one quarter of the way down, the cat's feet are at 70% height, the yellow planet may run off bottom. Lots of plain sky above and below, keep head and ears fully visible. No frames, borders, labels, letters, typography, numbers, UI, watermarks, logos, absolutely no writing. Art only.
```

### [头像九宫格](../src/assets/avatars.png)

```text
Use case: illustration-story
Asset type: a perfectly square 3 by 3 grid sprite sheet of NINE different cute Japanese cartoon avatar portraits for a Chinese interview sharing website.
Primary request: nine distinct, professionally illustrated modern original avatars of Chinese young adult developers, plus two cute pet avatars, in a consistent graphic style. Head and little bit of shoulders, each centered in its own square, large faces, clean simple dark ink outlines, pastel flat color, charming personable expressions, light cel shading and rosy cheeks. Each of the 9 squares has a different solid light candy-colored background, extending to its edges.
First row from left: cheerful smiling young man with short fluffy black hair in a royal blue hoodie on sunny apricot, cute orange tabby cat with a tiny blue scarf on sky blue, young woman with long dark hair and bangs in a lilac top on pink.
Second row: a fluffy white Samoyed puppy wearing a green bandana on mint, young man with round glasses and brown hair with a yellow sweatshirt on lavender, young woman with a high black bun and round glasses plus orange hoodie on pale yellow.
Third row: young man with black hair wearing over-ear blue headphones on bright cyan, young woman with wavy short brown hair wearing a green top on peach, smiling black-and-white panda on periwinkle.
Composition: SQUARE exact regular three columns by three rows CONTACT SHEET, nine full bleed square tiles, no spacing, no gutters and no margin. Exactly equal size square cells edge-to-edge. Center faces precisely in the middle of each grid cell with plenty of headroom, every whole head fits within a centered 85% circle in its cell. No circle borders, no drawn frames, no divider lines. Strong simple readable silhouettes for tiny user profile avatars. No lettering, no text, no watermark.
```
