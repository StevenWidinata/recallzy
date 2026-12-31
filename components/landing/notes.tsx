/** The sample page of notes. The hero, the example question and the examples below it all come from here. */
type Part = string | { term: string };

export const NOTES_TITLE = "Psychology, week 4: Memory";

export const NOTES: Part[][] = [
  ["New experiences become lasting memories with the help of the ", { term: "hippocampus" }, "."],
  ["Working memory holds only about ", { term: "four things" }, " at once."],
  ["In 1885, ", { term: "Ebbinghaus" }, " measured how fast he forgot lists of made-up syllables."],
  ["Forgetting is fastest in the ", { term: "first hours" }, ", then it slows down."],
  ["Every time you recall a fact, it gets ", { term: "easier to recall" }, " the next time."],
  ["So ", { term: "testing yourself" }, " beats reading the page again."],
];
