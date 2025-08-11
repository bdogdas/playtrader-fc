import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

const GAMEWEEK_DURATION = 60 * 1000; // 1 minute per gameweek for demo purposes

const fetchPlayers = async () => {
  return [
    { id: 1, name: "Jude Bellingham", position: "MID", price: 9.2, change: Math.random() * 10 - 5, performance: 12 },
    { id: 2, name: "Erling Haaland", position: "FWD", price: 12.5, change: Math.random() * 10 - 5, performance: 15 },
    { id: 3, name: "Bukayo Saka", position: "MID", price: 8.9, change: Math.random() * 10 - 5, performance: 9 },
    { id: 4, name: "Phil Foden", position: "MID", price: 8.4, change: Math.random() * 10 - 5, performance: 10 },
    { id: 5, name: "Mo Salah", position: "MID", price: 11.3, change: Math.random() * 10 - 5, performance: 13 },
  ];
};

export default function PlayTraderFC() {
  const [budget, setBudget] = useState(100);
  const [portfolio, setPortfolio] = useState([]);
  const [players, setPlayers] = useState([]);
  const [userPoints, setUserPoints] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [gameweek, setGameweek] = useState(1);
  const [timeLeft, setTimeLeft] = useState(GAMEWEEK_DURATION);

  useEffect(() => {
    loadPlayers();
    const interval = setInterval(() => {
      setGameweek((g) => g + 1);
      simulateGameweek();
    }, GAMEWEEK_DURATION);

    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 1000 ? t - 1000 : GAMEWEEK_DURATION));
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, []);

  const loadPlayers = async () => {
    const data = await fetchPlayers();
    setPlayers(data);
  };

  const simulateGameweek = () => {
    const newPlayers = players.map((p) => {
      const change = Math.random() * 10 - 5;
      const performance = Math.floor(Math.random() * 15);
      return { ...p, change, performance };
    });
    setPlayers(newPlayers);
    updatePortfolio(newPlayers);
    updateLeaderboard();
    setTimeLeft(GAMEWEEK_DURATION);
  };

  const updatePortfolio = (newPlayerData) => {
    let points = 0;
    const updated = portfolio.map((p) => {
      const updatedData = newPlayerData.find((np) => np.id === p.id);
      if (updatedData) {
        points += updatedData.performance;
        return { ...p, performance: updatedData.performance, price: updatedData.price, change: updatedData.change };
      }
      return p;
    });
    setPortfolio(updated);
    setUserPoints((prev) => prev + points);
  };

  const updateLeaderboard = () => {
    const user = { name: "You", points: userPoints };
    setLeaderboard([
      user,
      { name: "TraderTom", points: Math.floor(Math.random() * 300) },
      { name: "FPLGuru", points: Math.floor(Math.random() * 300) }
    ].sort((a, b) => b.points - a.points));
  };

  const handleBuy = (player) => {
    if (budget < player.price) return;
    setPortfolio([...portfolio, { ...player, uid: uuidv4() }]);
    setBudget(budget - player.price);
    setUserPoints(userPoints + player.performance);
  };

  const handleSell = (uid) => {
    const player = portfolio.find((p) => p.uid === uid);
    if (!player) return;
    setPortfolio(portfolio.filter((p) => p.uid !== uid));
    setBudget(budget + player.price);
    setUserPoints(userPoints - player.performance);
  };

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h1>PlayTrader FC (Gameweek {gameweek})</h1>
      <p>⏳ Next Gameweek in: {Math.floor(timeLeft / 1000)}s</p>
      <p>💰 Budget: £{budget.toFixed(2)}m</p>
      <p>📈 Performance Points: {userPoints}</p>

      <h2>Marketplace</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {players.map(player => (
          <div key={player.id} style={{ border: '1px solid #ccc', padding: 10, width: 200 }}>
            <h3>{player.name}</h3>
            <p>{player.position}</p>
            <p>£{player.price.toFixed(1)}m</p>
            <p style={{ color: player.change >= 0 ? 'green' : 'red' }}>
              {player.change >= 0 ? '+' : ''}{player.change.toFixed(2)}%
            </p>
            <p>🎯 Pts: {player.performance}</p>
            <button onClick={() => handleBuy(player)}>Buy</button>
          </div>
        ))}
      </div>

      <h2>My Portfolio</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {portfolio.map(player => (
          <div key={player.uid} style={{ border: '1px solid #ccc', padding: 10, width: 200 }}>
            <h3>{player.name}</h3>
            <p>{player.position}</p>
            <p>£{player.price.toFixed(1)}m</p>
            <p>🎯 Pts: {player.performance}</p>
            <button onClick={() => handleSell(player.uid)}>Sell</button>
          </div>
        ))}
      </div>

      <h2>Leaderboard</h2>
      <ul>
        {leaderboard.map((user, i) => (
          <li key={i}>{i + 1}. {user.name}: {user.points} pts</li>
        ))}
      </ul>
    </div>
  );
}
