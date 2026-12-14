// The shelf cards are our own discussion prompts. Book links go to the
// publisher or a bibliographic record. No cover art or book text is served.
export const cultureShelves = [
  {name: 'Film & TV', books: [
    {
      id: 'screen-matrix', title: 'The Matrix and Philosophy: Welcome to the Desert of the Real', author: 'William Irwin (ed.)',
      note: 'You know the steak is simulated. You still enjoy it. What, exactly, is missing from that dinner?',
      url: 'https://books.google.com/books/about/The_Matrix_and_Philosophy.html?id=dc1ZAAAAMAAJ',
    },
    {
      id: 'screen-good-place', title: 'The Good Place and Philosophy: Everything is Forking Fine!', author: 'Kimberly S. Engels (ed.)',
      note: 'Imagine a score for every good deed. Would knowing the score ruin your chances of becoming a better person?',
      url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781119633303',
    },
    {
      id: 'screen-black-mirror', title: 'Black Mirror and Philosophy: Dark Reflections', author: 'David Kyle Johnson (ed.)',
      note: 'A digital copy of you begs to be let out. What evidence would convince you it can suffer?',
      url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781119578291',
    },
    {
      id: 'screen-westworld', title: 'Westworld and Philosophy: If You Go Looking for the Truth, Get the Whole Thing',
      author: 'James B. South and Kimberly S. Engels (eds.)',
      note: 'Suppose someone wrote the memory that gives your life direction. Could the choices you make because of it still be yours?',
      url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781119437932',
    },
    {
      id: 'screen-star-wars', title: 'The Ultimate Star Wars and Philosophy: You Must Unlearn What You Have Learned',
      author: 'Jason T. Eberl and Kevin S. Decker (eds.)',
      note: 'Who in this galaxy gets to count as a person? Try making a case for a droid whose memory can be wiped.',
      url: 'https://onlinelibrary.wiley.com/book/10.1002/9781119038092',
    },
  ]},
  {name: 'Games & worlds', books: [
    {
      id: 'game-zelda', title: 'The Legend of Zelda and Philosophy: Link Outside the Box', author: 'Luke Cuddy (ed.)',
      note: 'The map changes, the hero returns. What makes a world feel like a place you have been before?',
      url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781394291045',
    },
    {
      id: 'game-agency', title: 'Games: Agency as Art', author: 'C. Thi Nguyen',
      note: 'For an hour you care intensely about getting a ball into a hole. What if the artist’s medium is your ability to care about a goal?',
      url: 'https://academic.oup.com/book/32137',
    },
    {
      id: 'game-move', title: 'How Games Move Us: Emotion by Design', author: 'Katherine Isbister',
      note: 'Compare watching a betrayal with pressing the button that makes it happen. Where does the feeling of guilt come from?',
      url: 'https://mitpress.mit.edu/9780262534451/how-games-move-us/',
    },
    {
      id: 'game-dragons', title: 'Dungeons & Dragons and Philosophy: Read and Gain Advantage on All Wisdom Checks',
      author: 'Christopher Robichaud (ed.)',
      note: 'Your character would betray the party. Your friends would hate it. Which obligations follow you to the table?',
      url: 'https://onlinelibrary.wiley.com/book/10.1002/9781118921166',
    },
    {
      id: 'game-failure', title: 'The Art of Failure: An Essay on the Pain of Playing Video Games', author: 'Jesper Juul',
      note: 'Think about the hardest level you ever finished. If you could have skipped every defeat, would you have missed something?',
      url: 'https://mitpress.mit.edu/9780262529952/the-art-of-failure/',
    },
    {
      id: 'game-last', title: 'The Last of Us and Philosophy: Look for the Light', author: 'Charles Joshua Horn (ed.)',
      note: 'What would you let happen to strangers to save the one person you love? Does it matter whether they asked to be saved?',
      url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781394221950',
    },
  ]},
] as const;
