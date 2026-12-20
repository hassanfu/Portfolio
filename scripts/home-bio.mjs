import { S as React } from './react.BEI-V41z.mjs';
import { t as TextReveal } from './TextReveal.O3tpOvsS.mjs';

const paragraphs = [
  {
    en: 'I’m Hassan, a product designer working on trading and prediction products at GMGN. I start by understanding the business goals and what people need, then use that to organize information and map out user flows. I like exploring options with the team, testing ideas with prototypes, and looking at feedback after launch to see whether we solved the original problem.',
    zh: '我是 Hassan，一名产品设计师，目前在 GMGN 做交易和预测产品。做业务设计时，我会先理清业务目标和用户需求，再梳理信息和操作流程。我喜欢和团队一起探索不同方案，通过原型验证想法，也会在上线后回看反馈，判断设计有没有解决最初的问题。'
  },
  {
    en: 'AI is part of my daily design practice. I use it to turn early ideas into interactive prototypes so I can try different approaches and understand the trade-offs. When I find a reliable way to handle recurring tasks like preparing assets or checking designs, I turn it into a reusable AI workflow. That leaves more time to explore ideas and refine the experience.',
    zh: 'AI 是我日常设计工作的一部分。我用它把早期想法快速做成可以操作的原型，在实际使用中比较方案的取舍。对于反复出现的素材制作和设计检查，我会把有效的做法整理成可复用的 AI 工作流，给探索和打磨体验留出更多时间。'
  },
  {
    en: 'Working on design systems at MEXC taught me to look for patterns across products. I build component libraries in Figma and test interactions and motion in Framer. Together with engineers, I define component states and document when and how to use each component, so we share the same reference from design through implementation.',
    zh: '在 MEXC 做设计系统的经历，让我习惯从多个产品场景里找共性。我用 Figma 搭建组件库，用 Framer 验证交互和动效，也会和研发一起明确组件的状态、适用场景和使用规范，让团队在设计和实现时有共同的依据。'
  }
];

function subscribe(update) {
  window.addEventListener('portfolio-language', update);
  return () => window.removeEventListener('portfolio-language', update);
}

const english = () => 'en';
const currentLanguage = () => window.HassanLanguage?.t('en', 'zh') || 'en';

function revealWords(text, language) {
  if (language === 'en') return text.match(/\S+\s*/gu);
  if (typeof Intl.Segmenter === 'function') {
    const words = new Intl.Segmenter('zh', { granularity: 'word' }).segment(text);
    return Array.from(words, word => word.segment);
  }
  return text.match(/[A-Za-z]+|./gu);
}

export function HomeBio(props) {
  const language = React.useSyncExternalStore(subscribe, currentLanguage, english);
  // All words start in the same color. Share their initial styling across the
  // prerendered breakpoints and write an inline color only as they light up.
  function renderWord(word, key, color) {
    const style = color === props.baseColor ? undefined : { color };
    return React.createElement('span', { key, style }, word);
  }
  const style = { '--bio-base': props.baseColor };
  return React.createElement('div', { className: 'home-bio', lang: language, style }, paragraphs.map((paragraph, index) =>
    React.createElement(TextReveal, {
      ...props, tag: 'p', key: index, words: revealWords(paragraph[language], language), renderWord
    })
  ));
}
