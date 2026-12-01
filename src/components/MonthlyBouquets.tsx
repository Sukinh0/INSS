import { Flower2, LockKeyhole, Sparkles } from 'lucide-react';
import type { CozyProgress } from '../lib/cozy';
import type { Attempt } from '../types';
import { monthlyBouquets } from '../lib/monthlyBouquets';
import '../monthly-bouquets.css';

function BouquetMark({ complete }: { complete: boolean }) {
  return <svg className={`bouquet-mark ${complete ? 'bouquet-mark-earned' : ''}`} viewBox="0 0 88 88" role="img" aria-label={complete ? 'Insígnia de buquê conquistada' : 'Insígnia de buquê em andamento'}>
    <circle cx="44" cy="44" r="39" className="bouquet-medal" />
    <path d="M44 68 31 48M44 68 44 44M44 68 57 48" className="bouquet-stem" />
    <path d="M36 58c-8-7-11-1-8 4 4 2 7 1 8-4Zm16 1c8-7 11-1 8 4-4 2-7 1-8-4Z" className="bouquet-leaf" />
    <path d="M30 48 44 66 58 48c-8 2-20 2-28 0Z" className="bouquet-wrap" />
    <path d="m38 64 6 7 6-7-6-3-6 3Z" className="bouquet-ribbon" />
    <g className="bouquet-flower bouquet-flower-one"><circle cx="31" cy="35" r="6"/><circle cx="31" cy="27" r="4"/><circle cx="39" cy="35" r="4"/><circle cx="31" cy="43" r="4"/><circle cx="23" cy="35" r="4"/><circle cx="31" cy="35" r="2" className="bouquet-center"/></g>
    <g className="bouquet-flower bouquet-flower-two"><circle cx="56" cy="33" r="6"/><circle cx="56" cy="25" r="4"/><circle cx="64" cy="33" r="4"/><circle cx="56" cy="41" r="4"/><circle cx="48" cy="33" r="4"/><circle cx="56" cy="33" r="2" className="bouquet-center"/></g>
    <g className="bouquet-flower bouquet-flower-three"><circle cx="44" cy="25" r="6"/><circle cx="44" cy="17" r="4"/><circle cx="52" cy="25" r="4"/><circle cx="44" cy="33" r="4"/><circle cx="36" cy="25" r="4"/><circle cx="44" cy="25" r="2" className="bouquet-center"/></g>
  </svg>;
}

export default function MonthlyBouquets({ progress, attempts = [], onStudy }: { progress: CozyProgress; attempts?: Attempt[]; onStudy?: () => void }) {
  const months = monthlyBouquets(progress, attempts);
  const current = months[0];
  const earned = months.filter(month => month.complete).length;
  return <section className="monthly-bouquets" aria-label="Insígnias mensais de buquê">
    <div className="monthly-bouquets-heading">
      <div><span className="monthly-bouquets-kicker"><Flower2 size={15}/> COLEÇÃO DE CONQUISTAS</span><h2>Buquês do mês <span aria-hidden="true">💐</span></h2><p>Novembro libera o primeiro buquê para quem tem mais de 30 dias de estudo no histórico; nos próximos meses, vale uma microaula por dia.</p></div>
      <span className="bouquet-count"><Sparkles size={15}/>{earned} {earned === 1 ? 'buquê' : 'buquês'}</span>
    </div>
    <div className="bouquet-month-grid">
      {months.map((month, index) => <article className={`bouquet-month ${month.complete ? 'bouquet-month-earned' : ''} ${index === 0 ? 'bouquet-month-current' : ''}`} key={month.key}>
        <div className="bouquet-art-wrap"><BouquetMark complete={month.complete}/>{month.complete && <span className="bouquet-earned-check" aria-label="Conquistado">✓</span>}{!month.complete && index > 0 && <LockKeyhole className="bouquet-lock" size={15}/>}</div>
        <strong>{month.label}</strong>
        <small>{month.retroactive ? 'Concedido pelo histórico' : month.complete ? 'Buquê conquistado!' : `${month.studiedDays} de ${month.totalDays} dias`}</small>
        {!month.complete && <div className="bouquet-progress" role="progressbar" aria-label={`Progresso de ${month.label}`} aria-valuemin={0} aria-valuemax={month.totalDays} aria-valuenow={month.studiedDays}><span style={{ width: `${Math.min(100, month.studiedDays / month.totalDays * 100)}%` }}/></div>}
      </article>)}
    </div>
    {current && !current.complete && onStudy && <button className="bouquet-cta" type="button" onClick={onStudy}><Flower2 size={16}/> Estudar uma microaula hoje <span>→</span></button>}
    <p className="bouquet-note">Conta uma microaula concluída por dia. Dias com simulados ou cartinhas continuam valendo para sua sequência, mas não para este buquê.</p>
  </section>;
}
