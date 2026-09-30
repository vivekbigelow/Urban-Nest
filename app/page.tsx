import { v1SharedVariables } from "./Assets/sharedVariables";


export default function Home() {
  return (
    <div>
      <h1 style={{ ...v1SharedVariables.typography.typeScale.display }}>
        Welcome to Urban Nest!
      </h1>
      <p>
        Urban Nest is an app where college students can find and post rooms
        availble to sublet.
      </p>
    </div>
  );
}
