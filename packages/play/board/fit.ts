/** Keeps the board just above the answers when these take more than one line. */
import { $ } from "../stage";
export function fitBoard(): () => void {
  const board = $("board");
  const answers = $("answers");
  const fit = () => {
    const tall = answers.classList.contains("rows") || answers.classList.contains("bank");
    board.style.bottom = tall ? `${answers.offsetHeight + 34}px` : "";
  };
  new ResizeObserver(fit).observe(answers);
  return fit;
}
