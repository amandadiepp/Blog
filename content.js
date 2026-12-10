// Change the masthead, issue, and editorial content here.
const blog = {
  name: "dieply online",
  author: "Amanda Diep",
  masthead: ["dieply", "online"],
  wordmarkCaption: "an internet publication by amanda diep",
  tagline: "a little bit of everything, really.",
  introduction: "thoughts, things, and other miscellaneous findings from the life of amanda diep.",
  portrait: { image: "headshot.jpg", alt: "Headshot of Amanda Diep", caption: "Amanda Diep" },
  issue: { number: "01", season: "Spring 2026" },
  favoritesEdition: "May 2026",
  about: [
    "Hi, I’m Amanda. I wanted a corner of the internet that felt more like a room than a profile. Somewhere the pictures don’t have to match and the half-finished things can stay out on the desk.",
    "This is part diary, part scrapbook, and part collection of links I’d send a friend with absolutely no context. You’ll find little essays, camera-roll leftovers, things I’m making, and whatever I can’t stop thinking about this month.",
    "Stay a while, poke around, and don’t mind the open tabs."
  ],
  posts: [
    {
      id: "making-the-everyday-feel-special", title: "On making the everyday feel special",
      date: "2026-05-24", category: "Life Lately", image: "cafe.jpg", alt: "Iced matcha and a handwritten notebook on a gingham café table",
      summary: "A small case for taking the long way home, using the good glass, and noticing what was already there.",
      body: [
        "There’s a glass I always save for when someone comes over. It has a slightly wobbly base and a tiny etched flower, and last Tuesday I realized I couldn’t remember the last time I’d used it. So I made an iced matcha and drank it out of the good glass at my desk.",
        "I used to think making an ordinary day special meant adding something to it: plans, a new outfit, a perfectly assembled little breakfast. Lately it’s been more about paying attention to the things that were already there. The way the kitchen changes at four. The bakery window on the long way home. The page in a notebook where the pen stopped working and I kept writing anyway.",
        "I started keeping a short list of these things. Not a gratitude practice, exactly. More like the captions I’d write on the backs of photos if anyone printed them anymore. ‘A really good peach.’ ‘The neighbor’s dog fell asleep in the sun again.’ ‘The ice made that little cracking sound.’",
        "I’m still guilty of waiting for the right time to use the good stuff. But I’m getting better at remembering that a Tuesday is as good a reason as any."
      ]
    },
    {
      id: "a-sunday-with-no-plans", title: "A Sunday with no plans",
      date: "2026-05-17", category: "Diary", image: "sunday.jpg", alt: "A book and wired headphones on a sunlit bed",
      summary: "A book in bed, a very late breakfast, and the quiet thrill of leaving the calendar blank.",
      body: [
        "I woke up without an alarm and finished the chapter I’d been falling asleep to all week. It was late enough to call my toast lunch, and I ate it standing by the window.",
        "Usually a blank day makes me want to fill it with errands. This time I opened the curtains, put on an album from the beginning, and let side A be the only thing I finished before noon.",
        "The laundry was still there when I got around to it. It always is. That might be the nicest argument for taking a Sunday off."
      ]
    },
    {
      id: "strawberry-season", title: "It’s strawberry season",
      date: "2026-05-09", category: "Little Joys", section: "kitchen", image: "berries.jpg", alt: "A blue ceramic bowl full of strawberries on a gingham picnic blanket",
      summary: "A love letter to the small, sweet berries that actually taste like strawberries.",
      body: [
        "At the market I bought the smaller berries, the ones that stain the paper bag by the time you get home. I washed them and ate a few over the sink before I put the rest in a bowl.",
        "Here’s my favorite way to keep them going one more day: slice the soft ones, give them a little sugar and a squeeze of lemon, and leave them in the fridge until there’s syrup at the bottom. Spoon it all over yogurt or buttered toast.",
        "Or just take the whole bowl outside and share it. Nobody needs a recipe for that."
      ]
    },
    {
      id: "beads-on-the-kitchen-table", title: "Beads on the kitchen table",
      date: "2026-04-25", category: "Making Things", section: "work-in-progress", image: "charms-photo.jpg", alt: "Pearls, thread, and little charms collected in flower-shaped dishes",
      summary: "A tiny phone charm and the pleasure of making something that doesn’t need to be useful.",
      body: [
        "I laid a dish towel out on the table so the small beads wouldn’t roll away. This worked until I reached for the thread and accidentally shook three of them onto the floor.",
        "My favorite version of the charm used one mismatched gold bead, a pink heart, and two pearls. Leaving everything a little off-center made it feel like something a friend would have made at a sleepover.",
        "Use a piece of cord thin enough to go through your smallest bead twice. Leave room at the top for the loop, try your colors on the towel first, and don’t worry if your second version looks nothing like the first."
      ]
    },
    {
      id: "the-long-way-home", title: "The long way home",
      date: "2025-10-12", category: "Diary", image: "wildflowers.jpg", alt: "Sunlight through tree branches above a patch of wildflowers",
      summary: "An extra ten minutes outside, just because the light was good.",
      body: [
        "I took the path by the trees instead of cutting straight across. The sun was already low, and for a minute everything looked like it was lit from behind.",
        "I took one picture. It’s crooked, there’s a leaf in front of the lens, and nothing is quite in focus. I think that’s why it feels like being there."
      ]
    }
  ],
  favorites: [
    { title: "Iced matcha", category: "The drink", image: "cafe.jpg", alt: "Iced matcha at a café table", note: "the good ice matters!", review: "Grassy, a little sweet, and best in a glass big enough for an irresponsible amount of ice." },
    { title: "Wired headphones", category: "On repeat", image: "sunday.jpg", alt: "Wired headphones and a book", note: "no charging required", review: "For listening to an album in order and pretending it’s the soundtrack to the walk home." },
    { title: "Little phone charms", category: "Made by hand", image: "charms-photo.jpg", alt: "Beads and charms spread across a craft table", note: "more beads, obviously", review: "A very good use for the beads left over from every other project." }
  ],
  unfinished: [
    { title: "Make something with the leftover beads", note: "Start with whatever turned up at the bottom of the bead dish." },
    { title: "Make a page for the photos that don’t go anywhere", note: "Keep the crooked ones. Especially the crooked ones." },
    { title: "Write down the small recipes", note: "The ones with no measurements are probably the ones worth saving." }
  ],
  photos: [
    { title: "Matcha and a page to fill", image: "cafe.jpg", alt: "Notebook, iced matcha, and pink flowers on a café table" },
    { title: "The long way through the park", image: "wildflowers.jpg", alt: "Sun flare and wildflowers against blue sky" },
    { title: "The good strawberries", image: "berries.jpg", alt: "Strawberries in a blue ceramic bowl" },
    { title: "One more chapter", image: "sunday.jpg", alt: "Book and headphones resting on white bedding" },
    { title: "Things on the craft table", image: "charms-photo.jpg", alt: "Gold charms and pink thread on a craft table" }
  ],
  finds: [
    { title: "WindowSwap", url: "https://www.window-swap.com/", note: "Look out someone else’s window for a few minutes." },
    { title: "The Public Domain Review", url: "https://publicdomainreview.org/", note: "An excellent rabbit hole for old illustrations and strange, beautiful books." },
    { title: "Neal.fun", url: "https://neal.fun/", note: "Tiny, curious corners of the web to get happily sidetracked in." }
  ]
};
