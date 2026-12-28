import type { JSX } from 'react';
import {
  FormEvent,
  Component,
  useEffect,
  useState,
  ChangeEvent,
} from 'react';


import {
  DataStore,
  PlayerProfile,
} from './DataStore';

import {
  GameView
} from './GameView';


import './Game.css';

const API_URL = import.meta.env.VITE_API;

const ErrorView = () => {
  return (
    <div className="splash error">
      Could not connect!!!
    </div>
  );
};

const LoadingView = () => {
  return (
    <div className="splash loading">
      Loading....
    </div>
  );
}

interface JoinViewProps {
  onJoin: (playerName: string) => void;
}

const JoinView = (props: JoinViewProps) => {
  const defaultName = "Player-" + Math.round(1000 * Math.random()).toString();

  const [playerName, setPlayerName] = useState(defaultName);

  const update = (event: ChangeEvent<HTMLInputElement>) => {
    setPlayerName(event.target.value);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onJoin(playerName);
  };

  return (
    <div className="join">
      <fieldset>
        <legend>Join the game</legend>

        <form onSubmit={submit}>
          <label>Name:</label>
          <input type="text" name="name" onChange={update} value={playerName}/>
          <input type="submit" onClick={submit} value="Join"/>
        </form>

      </fieldset>
    </div>
  );
}

class StatsView extends Component {
  render() {
    return (
      <div className="server-stats">
        <p><em>{DataStore.instance.manifest?.num_players_online}</em> players online now!</p>
        <p>Server age: {DataStore.instance?.manifest?.server_age}</p>
      </div>
    );
  }
}


const Game = () => {

  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [profile, setProfile] = useState<PlayerProfile>();
  const [gameView, setGameView] = useState<JSX.Element | null>(null);

  useEffect(() => {

    const handler = {
      onLoaded: () => {
        setLoaded(true);
        DataStore.instance.load(window.localStorage);
      },
      onError: () => {
        setError(true);
      },
    };

    DataStore.instance.loadManifest(API_URL || "", handler);
  }, []);

  const onJoin = (playerName: string) => {
    const newProfile = {name: playerName};
    setProfile(newProfile);
    if (!gameView) {
      setGameView(<GameView profile={newProfile} />);
    }
  };

  let contents;
  if (profile && gameView) {
    contents = gameView;
  } else if (loaded) {
    contents = <div>
      <JoinView onJoin={onJoin} />
      <StatsView />
    </div>;
  } else if (error) {
    contents = <ErrorView />;
  } else {
    contents = <LoadingView />;
  }

  return (
    <div className="Game">
      {contents}
    </div>
  );
}

export default Game;
