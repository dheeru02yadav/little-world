import type { Lesson } from '../content/data';
import { Img } from '../components/Img';
import { ShapeSvg } from '../components/ShapeSvg';
import { pic } from '../content/data';

const PIC: Record<string, string> = {
  'ani-1': 'cow', 'ani-2': 'tiger', 'ani-3': 'penguin', 'ani-4': 'owl',
  'food-1': 'banana', 'food-2': 'broccoli', 'food-3': 'grapes', 'food-4': 'watermelon',
  'col-2': 'parrot', 'shp-2': 'pizza',
};
export function LessonIcon({ lesson }: { lesson: Lesson }) {
  const k = lesson.kind;
  if (PIC[lesson.id]) return <Img src={pic(PIC[lesson.id])} alt="" className="size-[85%] object-contain sticker" />;
  const big = 'font-display font-bold text-ink text-outline';
  switch (k.type) {
    case 'letters': return <span className={`${big} text-4xl text-white`}>{['A B', 'J K', 'S T'][k.from / 9 | 0]}</span>;
    case 'letterTree': return <span className={`${big} text-3xl text-white`}>A–Z</span>;
    case 'count': return <span className={`${big} text-4xl text-white`}>1 2 3</span>;
    case 'tens': return <span className={`${big} text-4xl text-white`}>100</span>;
    case 'add': return <span className={`${big} text-4xl text-white`}>2+3</span>;
    case 'sub': return <span className={`${big} text-4xl text-white`}>5−2</span>;
    case 'pattern': return <span className={`${big} text-3xl text-white`}>2 4 6</span>;
    case 'colors': return <div className="grid grid-cols-2 gap-1">{['#ef5350', '#42a5f5', '#ffd54f', '#66bb6a'].map((c) => <span key={c} className="size-7 rounded-full border-2 border-ink/60" style={{ background: c }} />)}</div>;
    case 'mix': return <span className="text-4xl">🎨</span>;
    case 'shapes': return <ShapeSvg id="star" color="#ffb74d" className="size-[80%]" />;
    case 'sides': return <ShapeSvg id="triangle" color="#8fd3f4" className="size-[80%]" />;
    default: return <span className="text-4xl">⭐</span>;
  }
}
