
import React from 'react';
import { Tournament, TournamentMatch, TeamSide } from '../types';
import { Trophy, Plus, Play, ChevronRight, Medal, Shield } from 'lucide-react';

interface TournamentBracketProps {
  tournament: Tournament;
  onUpdateTournament: (t: Tournament) => void;
  onPlayMatch: (match: TournamentMatch) => void;
}

const TournamentBracket: React.FC<TournamentBracketProps> = ({ tournament, onUpdateTournament, onPlayMatch }) => {
  
  // Helper to find or create a match slot in the next round
  const ensureNextRoundSlot = (rounds: TournamentMatch[][], currentRoundIdx: number, currentMatchIdx: number) => {
    const nextRoundIdx = currentRoundIdx + 1;
    const targetMatchIdx = Math.floor(currentMatchIdx / 2);

    // Create next round if it doesn't exist
    if (!rounds[nextRoundIdx]) {
      rounds[nextRoundIdx] = [];
    }

    // Create target match slot if it doesn't exist
    if (!rounds[nextRoundIdx][targetMatchIdx]) {
      rounds[nextRoundIdx][targetMatchIdx] = {
        id: `r${nextRoundIdx}-m${targetMatchIdx}`,
        roundIndex: nextRoundIdx,
        matchIndex: targetMatchIdx,
        teamAName: null,
        teamBName: null,
        winner: null,
        status: 'SCHEDULED'
      };
    }
    return rounds;
  };

  const addMatchToRound1 = () => {
    const newRounds = [...tournament.rounds];
    if (!newRounds[0]) newRounds[0] = [];
    
    const matchIdx = newRounds[0].length;
    
    // Create new match
    newRounds[0].push({
      id: `r0-m${matchIdx}`,
      roundIndex: 0,
      matchIndex: matchIdx,
      teamAName: `Team ${matchIdx * 2 + 1}`,
      teamBName: `Team ${matchIdx * 2 + 2}`,
      winner: null,
      status: 'SCHEDULED'
    });

    // Ensure slot exists in round 2
    const updatedRounds = ensureNextRoundSlot(newRounds, 0, matchIdx);
    onUpdateTournament({ rounds: updatedRounds });
  };

  const updateTeamName = (roundIdx: number, matchIdx: number, team: 'A' | 'B', name: string) => {
    const newRounds = [...tournament.rounds];
    const match = newRounds[roundIdx][matchIdx];
    
    if (team === 'A') match.teamAName = name;
    else match.teamBName = name;
    
    onUpdateTournament({ rounds: newRounds });
  };

  const setWinner = (roundIdx: number, matchIdx: number, winner: 'A' | 'B') => {
    let newRounds = [...tournament.rounds];
    const match = newRounds[roundIdx][matchIdx];
    
    // 1. Set winner for current match
    match.winner = winner;
    match.status = 'PLAYED';
    match.scoreSummary = 'Winner Decided'; // Simplified for manual advancement

    // 2. Advance to next round
    const nextRoundIdx = roundIdx + 1;
    const nextMatchIdx = Math.floor(matchIdx / 2);
    const isTeamAInNext = matchIdx % 2 === 0; // Even index goes to Team A, Odd goes to Team B

    // Ensure next round exists
    newRounds = ensureNextRoundSlot(newRounds, roundIdx, matchIdx);
    
    const nextMatch = newRounds[nextRoundIdx][nextMatchIdx];
    const winnerName = winner === 'A' ? match.teamAName : match.teamBName;

    if (isTeamAInNext) {
        nextMatch.teamAName = winnerName;
    } else {
        nextMatch.teamBName = winnerName;
    }
    
    // Reset winner in next match if we changed the entrant
    nextMatch.winner = null;
    nextMatch.status = 'SCHEDULED';

    onUpdateTournament({ rounds: newRounds });
  };

  return (
    <div className="w-full h-full flex flex-col bg-surface-dark overflow-hidden">
      <div className="flex justify-between items-center p-6 border-b border-gray-800 bg-surface-card/50">
        <div className="flex items-center gap-3">
            <div className="bg-yellow-600/20 p-3 rounded-xl text-yellow-500">
                <Trophy size={28} />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-white">Tournament Bracket</h1>
                <p className="text-sm text-gray-400">Manage rounds and matches</p>
            </div>
        </div>
        <button 
            onClick={addMatchToRound1}
            className="flex items-center gap-2 px-4 py-2 bg-kabaddi-orange hover:bg-orange-600 text-white rounded-lg font-bold transition shadow-lg shadow-orange-900/20"
        >
            <Plus size={18} /> Add Match (Round 1)
        </button>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-auto p-8">
        <div className="flex gap-12 min-w-max">
            {tournament.rounds.map((round, roundIdx) => (
                <div key={roundIdx} className="flex flex-col gap-6 w-80">
                    <div className="flex items-center justify-between mb-2 border-b border-gray-700 pb-2">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                            {roundIdx === 0 ? 'Round 1' : 
                             roundIdx === tournament.rounds.length - 1 && tournament.rounds.length > 2 ? 'Finals' : 
                             `Round ${roundIdx + 1}`}
                        </h3>
                        <span className="text-xs font-mono text-gray-600 bg-gray-900 px-2 py-0.5 rounded">{round.length} Matches</span>
                    </div>
                    
                    <div className="flex flex-col gap-8 justify-center h-full">
                        {round.map((match, matchIdx) => (
                            <div 
                                key={match.id} 
                                className={`
                                    relative bg-surface-card border rounded-xl overflow-hidden transition-all
                                    ${match.status === 'PLAYED' ? 'border-green-900/50 opacity-70' : 'border-gray-700 shadow-xl'}
                                `}
                            >
                                {/* Match Header */}
                                <div className="bg-surface-highlight px-4 py-2 flex justify-between items-center border-b border-gray-800">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase">Match #{matchIdx + 1}</span>
                                    {match.status === 'SCHEDULED' && match.teamAName && match.teamBName && (
                                        <button 
                                            onClick={() => onPlayMatch(match)}
                                            className="flex items-center gap-1 text-[10px] font-bold text-kabaddi-orange hover:text-white transition"
                                            title="Load into Scoreboard"
                                        >
                                            <Play size={10} /> PLAY
                                        </button>
                                    )}
                                </div>

                                {/* Team A */}
                                <div className={`p-3 flex justify-between items-center ${match.winner === 'A' ? 'bg-green-900/20' : ''}`}>
                                    {roundIdx === 0 ? (
                                        <input 
                                            value={match.teamAName || ''}
                                            onChange={(e) => updateTeamName(roundIdx, matchIdx, 'A', e.target.value)}
                                            className="bg-transparent text-sm font-bold text-white focus:outline-none w-full placeholder-gray-600"
                                            placeholder="TBD"
                                        />
                                    ) : (
                                        <span className={`text-sm font-bold ${match.teamAName ? 'text-white' : 'text-gray-600 italic'}`}>
                                            {match.teamAName || 'Waiting...'}
                                        </span>
                                    )}
                                    
                                    {match.teamAName && match.teamBName && !match.winner && (
                                        <button onClick={() => setWinner(roundIdx, matchIdx, 'A')} className="text-gray-600 hover:text-green-500">
                                            <Medal size={16} />
                                        </button>
                                    )}
                                    {match.winner === 'A' && <Shield size={14} className="text-green-500" />}
                                </div>

                                {/* Divider */}
                                <div className="h-px bg-gray-800 w-full flex items-center justify-center">
                                    <span className="bg-surface-card px-2 text-[10px] text-gray-600 font-black">VS</span>
                                </div>

                                {/* Team B */}
                                <div className={`p-3 flex justify-between items-center ${match.winner === 'B' ? 'bg-green-900/20' : ''}`}>
                                    {roundIdx === 0 ? (
                                        <input 
                                            value={match.teamBName || ''}
                                            onChange={(e) => updateTeamName(roundIdx, matchIdx, 'B', e.target.value)}
                                            className="bg-transparent text-sm font-bold text-white focus:outline-none w-full placeholder-gray-600"
                                            placeholder="TBD"
                                        />
                                    ) : (
                                        <span className={`text-sm font-bold ${match.teamBName ? 'text-white' : 'text-gray-600 italic'}`}>
                                            {match.teamBName || 'Waiting...'}
                                        </span>
                                    )}

                                    {match.teamAName && match.teamBName && !match.winner && (
                                        <button onClick={() => setWinner(roundIdx, matchIdx, 'B')} className="text-gray-600 hover:text-green-500">
                                            <Medal size={16} />
                                        </button>
                                    )}
                                    {match.winner === 'B' && <Shield size={14} className="text-green-500" />}
                                </div>
                                
                                {/* Connector Line Logic (Visual only) */}
                                {roundIdx < tournament.rounds.length - 1 && (
                                    <div className="absolute top-1/2 -right-4 w-4 h-px bg-gray-700 z-0" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            
            {/* Winner Podium Area if Final is played */}
            {tournament.rounds.length > 0 && 
             tournament.rounds[tournament.rounds.length-1][0]?.winner && (
                <div className="flex flex-col justify-center items-center w-60 animate-in slide-in-from-left duration-700">
                    <Trophy size={64} className="text-yellow-500 mb-4 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
                    <h2 className="text-yellow-500 font-black text-2xl uppercase tracking-widest mb-2">Champion</h2>
                    <div className="text-white font-bold text-xl bg-gray-800 px-6 py-3 rounded-lg border border-yellow-600/50">
                        {tournament.rounds[tournament.rounds.length-1][0].winner === 'A' 
                            ? tournament.rounds[tournament.rounds.length-1][0].teamAName 
                            : tournament.rounds[tournament.rounds.length-1][0].teamBName}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default TournamentBracket;
