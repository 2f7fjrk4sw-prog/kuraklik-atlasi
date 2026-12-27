import { useEffect, useState } from 'react';
import { fetchCloudTelemetry, type GameScoreRecord } from '../services/huaweiCloudClient';
import type { CountryFeatureItem } from '../utils/worldGeo';
import { ClimateDetectiveGame } from './games/ClimateDetectiveGame';
import { DamCardsGame } from './games/DamCardsGame';
import { GlobeFindGame } from './games/GlobeFindGame';

type ActiveGameId = 'dam-cards' | 'detective' | 'globe-find';

interface GamesHubProps {
  countries: CountryFeatureItem[];
}

const GAME_NAMES: Record<ActiveGameId, string> = {
  'dam-cards': 'Barajı Kurtar',
  detective: 'İklim Dedektifi',
  'globe-find': 'Küre Üzerinde Bul',
};

export function GamesHub({ countries }: GamesHubProps) {
  const [activeGame, setActiveGame] = useState<ActiveGameId>('dam-cards');
  const [recentScores, setRecentScores] = useState<GameScoreRecord[]>([]);

  const refreshScores = () => {
    void fetchCloudTelemetry().then((res) => setRecentScores(res.recentScores));
  };

  useEffect(() => {
    refreshScores();
  }, []);

  return (
    <main className="games-unigrid-page">
      {/* Üst Oyun Seçici Unigrid Şeridi */}
      <div className="games-selector-bar" role="tablist" aria-label="Mini oyun seçimi">
        <button
          type="button"
          role="tab"
          aria-selected={activeGame === 'dam-cards'}
          className={`game-tab-btn ${activeGame === 'dam-cards' ? 'is-active' : ''}`}
          onClick={() => setActiveGame('dam-cards')}
        >
          <strong>1. Barajı Kurtar</strong>
          <span>Evet / Hayır Su Krizi Kararları</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeGame === 'detective'}
          className={`game-tab-btn ${activeGame === 'detective' ? 'is-active' : ''}`}
          onClick={() => setActiveGame('detective')}
        >
          <strong>2. İklim Dedektifi</strong>
          <span>+3.0°C Kuraklık Tahmini</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeGame === 'globe-find'}
          className={`game-tab-btn ${activeGame === 'globe-find' ? 'is-active' : ''}`}
          onClick={() => setActiveGame('globe-find')}
        >
          <strong>3. Küre Üzerinde Bul</strong>
          <span>3B Dünya Haritasında İpucu Avı</span>
        </button>
      </div>

      {activeGame === 'globe-find' ? (
        <GlobeFindGame countries={countries} onScoreSaved={refreshScores} />
      ) : (
        <div className="games-content-with-board">
          <div className="games-main-col">
            {activeGame === 'dam-cards' && <DamCardsGame onScoreSaved={refreshScores} />}
            {activeGame === 'detective' && <ClimateDetectiveGame onScoreSaved={refreshScores} />}
          </div>

          <aside className="scoreboard-col" aria-label="Son kaydedilen skorlar">
            <div className="unigrid-heavy-rule" />
            <h3>Son Kaydedilen Skorlar</h3>
            <p className="board-sub">Huawei Cloud RDS PostgreSQL (tr-west-1)</p>
            <table className="unigrid-table">
              <thead>
                <tr>
                  <th>Oyuncu</th>
                  <th>Oyun</th>
                  <th>Puan</th>
                </tr>
              </thead>
              <tbody>
                {recentScores.slice(0, 8).map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.playerAlias}</strong>
                    </td>
                    <td>{GAME_NAMES[row.gameId] ?? row.gameId}</td>
                    <td className="num-col">{row.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        </div>
      )}
    </main>
  );
}
