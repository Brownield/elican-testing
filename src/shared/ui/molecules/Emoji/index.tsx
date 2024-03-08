import s from './Emoji.module.css';

interface EmojiProps {
    id?: number;
    emoji?: any;
    scale?: number;
    width?: number;
}

export const Emoji = ({id, emoji, scale = 0.38, width = 25}: EmojiProps) => {
    return (
        <div style={{width: width + 'px'}} className={s.emojiOverlay}>
      <span
          className={s.span}
          style={{
              backgroundPosition: '-' + id + 'px 0',
              transform: 'translate(-50%, -50%) scale(' + scale + ')'
          }}
      >
        {emoji}
      </span>
        </div>
    );
};
