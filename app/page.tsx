import { v1SharedVariables } from "./Assets/sharedVariables";


export default function Home() {
  return (
    <div>
      <h1 style={{ ...v1SharedVariables.typography.typeScale.display }}>
        Welcome to LeaseLoop!
      </h1>
      <p>
        LeaseLoop is an app where college students can find and post rooms availble to sublet.
      </p>
    </div>
  );
}
