import { Link } from "react-router-dom";
import LogoDrop from "./icons/LogoDrop.jsx";

export default function Logo() {
  return (
    <Link className="logo" to="/signup">
      <LogoDrop />
      Fluidly
    </Link>
  );
}
