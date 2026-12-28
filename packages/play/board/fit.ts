/** Keeps the board just above the answers when these take more than one line. */
import { $ } from "../stage";
export function fitBoard(): () => void {
  const board = $("board");
  const answers = $("answers");
  const fit = () => {
    const tall = answers.classList.contains("rows") || answers.classList.contains("bank");
    board.style.bottom = tall ? `${answers.offsetHeight + 34}px` : "";
  };
  // a long question on a small phone takes three lines: the board makes room, and keeps it for this round
  const say = $("say");
  const room = () => {
    const s = say.getBoundingClientRect();
    const b = board.getBoundingClientRect();
    if (s.height && s.top < b.top && s.bottom > b.top && s.right > b.left && s.left < b.right) board.style.top = `${say.offsetTop + say.offsetHeight + 6}px`;
  };
  new ResizeObserver(fit).observe(answers);
  new ResizeObserver(room).observe(say);
  return () => {
    board.style.top = "";
    fit();
    requestAnimationFrame(room);
  };
}
