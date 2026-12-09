// LITTLE WORLD asset manifest for Antigravity image generation.
// kind: "char" = isolated subject on pure white (background removed later), "bg" = full scene.
export const STYLE =
  'Cute 2D digital cartoon illustration for a children\'s learning app (ages 3-8): soft rounded shapes, ' +
  'thick soft dark-brown outlines, expressive happy faces with big shiny eyes and rosy cheeks, friendly chubby ' +
  'proportions, vibrant pastel colours, gentle flat shading with a light grain, polished children\'s storybook ' +
  'artwork. Absolutely NO text, letters, numbers, words, logos or watermarks anywhere in the image.';

export const CHAR =
  'ONE single subject, centered, full body fully visible with margin around it, on a plain flat pure white ' +
  '(#FFFFFF) background, no ground shadow, no scenery, no border, square 1:1 image.';

export const BG =
  'Wide 16:9 landscape scene, no characters in the middle, keep the centre and lower-middle calm and open ' +
  '(UI cards will sit there), interesting detail toward the edges and corners, soft dreamy depth.';

const c = (id, desc) => ({ id, kind: 'char', desc });
const b = (id, desc) => ({ id, kind: 'bg', desc });

export const GROUPS = {
  mascot: [
    c('mascot/ellie-wave', 'Ellie, a baby elephant mascot: soft blue-grey skin, big pink inner ears, rosy cheeks, tiny tuft of hair, standing and waving one front foot hello, trunk curled up happily, big smile.'),
    c('mascot/ellie-happy', 'Ellie, the same baby elephant (blue-grey, pink inner ears, rosy cheeks, tiny hair tuft) jumping for joy with both arms up, eyes squeezed happy, little sparkles around.'),
    c('mascot/ellie-think', 'Ellie, the same baby elephant (blue-grey, pink inner ears, rosy cheeks, tiny hair tuft) sitting, tapping trunk on chin, thinking with a curious smile, holding a small glowing light bulb.'),
    c('mascot/ellie-cheer', 'Ellie, the same baby elephant (blue-grey, pink inner ears, rosy cheeks, tiny hair tuft) giving a thumbs up and winking, encouraging pose.'),
    c('mascot/ellie-read', 'Ellie, the same baby elephant (blue-grey, pink inner ears, rosy cheeks, tiny hair tuft) sitting and holding an open colourful picture book, smiling.'),
  ],
  backgrounds: [
    b('backgrounds/home', 'A cheerful little planet world of rolling green hills under a pastel sky with fluffy clouds and a soft sun; tiny toy-like houses, a castle of colourful building blocks, a winding yellow path, round trees, balloons far away.'),
    b('backgrounds/alphabet-forest', 'A friendly sunny storybook forest clearing: big round leafy trees, mushrooms, flowers, wooden signposts without writing, soft green grass, light rays through leaves.'),
    b('backgrounds/number-island', 'A tropical cartoon island in a turquoise sea: sandy beach, palm trees, seashells, a little lighthouse, sailboats far away, gentle waves.'),
    b('backgrounds/animal-kingdom', 'A sunny savanna-meets-jungle landscape: acacia trees, jungle vines at the sides, a blue watering hole, distant mountains, warm golden grass.'),
    b('backgrounds/food-garden', 'A lush vegetable and fruit garden: neat garden beds with leafy vegetables, an apple tree, a wooden fence, watering can, sunflowers, pastel sky.'),
    b('backgrounds/color-town', 'A tiny rainbow town street: rounded houses each painted a different bright colour, a rainbow in the sky, colourful awnings, flower boxes, cobblestone road.'),
    b('backgrounds/shape-playground', 'A playful playground built from geometric shapes: triangle slide roofs, circle tunnels, square climbing blocks, star kites, a ferris wheel in the distance, soft rubber floor.'),
    b('backgrounds/map', 'A top-down illustrated adventure map of a small cartoon world, seen from above like a board game: a forest area top-left, a sea with an island top-right, a savanna with trees middle-left, a garden with vegetable beds middle-right, a rainbow-coloured town bottom-left, a geometric playground bottom-right, all connected by one winding dotted sand path, little rivers and bridges. No labels.'),
    b('backgrounds/reward', 'A festive night-purple sky full of soft glowing stars, confetti and gentle sparkles, a soft spotlight glow in the centre.'),
  ],
  animals: [
    c('animals/dog', 'A happy puppy dog, tan and white with floppy ears and a red collar, sitting.'),
    c('animals/cat', 'A cute orange tabby kitten with long tail and whiskers, sitting.'),
    c('animals/cow', 'A cute black-and-white spotted cow with a little bell, standing.'),
    c('animals/lion', 'A cute lion cub with a big fluffy orange mane, sitting and smiling.'),
    c('animals/elephant', 'A cute adult grey elephant with a long trunk raised, standing (different from a baby mascot: larger, plain grey).'),
    c('animals/monkey', 'A cute brown monkey with a peach face holding a banana.'),
    c('animals/rabbit', 'A cute grey-white bunny rabbit with long pink ears, sitting.'),
    c('animals/bear', 'A cute brown teddy-like bear cub standing and waving.'),
    c('animals/duck', 'A cute yellow duckling with an orange beak.'),
    c('animals/frog', 'A cute green frog sitting with a big smile.'),
    c('animals/fish', 'A cute round orange-and-white clownfish swimming.'),
    c('animals/owl', 'A cute brown owl with big round eyes, perched.'),
    c('animals/horse', 'A cute brown pony horse with a dark mane, standing.'),
    c('animals/sheep', 'A cute fluffy white sheep with a dark face.'),
    c('animals/pig', 'A cute pink piglet with a curly tail.'),
    c('animals/penguin', 'A cute baby penguin, black and white with orange feet.'),
    c('animals/tiger', 'A cute tiger cub, orange with black stripes, sitting.'),
    c('animals/zebra', 'A cute zebra foal with black and white stripes, standing.'),
    c('animals/giraffe', 'A cute baby giraffe with brown spots, standing.'),
    c('animals/hen', 'A cute plump white hen with a red comb.'),
    c('animals/parrot', 'A cute colourful parrot, red, blue and yellow, perched.'),
    c('animals/dolphin', 'A cute smiling blue dolphin jumping.'),
    c('animals/butterfly', 'A cute butterfly with pastel pink and blue wings.'),
    c('animals/turtle', 'A cute green sea turtle with a patterned shell.'),
  ],
  food: [
    c('food/apple', 'A shiny red apple with a green leaf, with a tiny happy face.'),
    c('food/banana', 'A bright yellow banana with a tiny happy face.'),
    c('food/orange', 'A round orange fruit with a leaf, with a tiny happy face.'),
    c('food/grapes', 'A bunch of purple grapes with a leaf, with a tiny happy face.'),
    c('food/strawberry', 'A red strawberry with green top, with a tiny happy face.'),
    c('food/watermelon', 'A slice of watermelon, red with black seeds and green rind, with a tiny happy face.'),
    c('food/mango', 'A ripe yellow-orange mango with a leaf, with a tiny happy face.'),
    c('food/carrot', 'An orange carrot with green leafy top, with a tiny happy face.'),
    c('food/broccoli', 'A green broccoli floret, with a tiny happy face.'),
    c('food/tomato', 'A round red tomato with green stem, with a tiny happy face.'),
    c('food/corn', 'A yellow corn cob in green husk, with a tiny happy face.'),
    c('food/potato', 'A brown potato, with a tiny happy face.'),
    c('food/peas', 'An open green pea pod with round peas, with a tiny happy face.'),
    c('food/eggplant', 'A purple eggplant (brinjal) with green cap, with a tiny happy face.'),
    c('food/pumpkin', 'An orange pumpkin, with a tiny happy face.'),
    c('food/cucumber', 'A green cucumber, with a tiny happy face.'),
  ],
  objects: [
    c('alphabet/ice-cream', 'A strawberry ice cream cone with sprinkles.'),
    c('alphabet/jellyfish', 'A cute pink jellyfish with wavy tentacles and a happy face.'),
    c('alphabet/kite', 'A colourful diamond kite with a ribbon tail flying.'),
    c('alphabet/nest', 'A bird nest made of twigs with three pale blue eggs.'),
    c('alphabet/queen', 'A golden queen crown with colourful jewels.'),
    c('alphabet/umbrella', 'An open rainbow-striped umbrella.'),
    c('alphabet/van', 'A cute rounded mint-green van, side view.'),
    c('alphabet/xylophone', 'A toy xylophone with rainbow-coloured bars and two mallets.'),
    c('alphabet/yoyo', 'A red yo-yo on a string.'),
    c('alphabet/ball', 'A bouncy red-and-blue beach ball.'),
    c('alphabet/sun', 'A smiling cartoon sun with rounded rays.'),
    c('alphabet/house', 'A cute little house with red roof and round windows.'),
    c('shapes/clock', 'A round wall clock, pastel blue.'),
    c('shapes/gift', 'A square gift box with a pink ribbon bow.'),
    c('shapes/pizza', 'A triangle slice of cheese pizza.'),
    c('shapes/egg', 'A white oval egg.'),
    c('shapes/door', 'A rectangle wooden door with a round knob.'),
    c('shapes/starfish', 'A cute orange starfish with a happy face.'),
  ],
  rewards: [
    c('rewards/medal', 'A shiny gold medal with a star in the middle and a red ribbon, glowing.'),
    c('rewards/trophy', 'A shiny golden trophy cup with stars.'),
    c('rewards/chest', 'An open treasure chest overflowing with stars and gems.'),
    c('rewards/star', 'A plump smiling golden star with rosy cheeks.'),
  ],
};
