import s from './TextArea.module.css'
import React from 'react'

export const TextArea = ({
	disabled,
	placeholder,
	minHeight,
	value,
	onClick,
	onChange,
	name,
	error,
	maxHeight,
	className,
	overlayClassName,
	ref,
	spellCheck,
	tooltip,
}) => {
	return (
		<div className={s.wrapper}>
			{disabled ? <div className={s.loader} /> : null}
			<div className={s.overlay + ' ' + overlayClassName}>
				<textarea
					disabled={disabled}
					style={{ minHeight: minHeight + 'px', maxHeight: maxHeight + 'px' }}
					className={s.area + ' ' + className}
					placeholder={placeholder}
					value={value}
					ref={ref}
					name={name}
					onClick={onClick}
					onChange={onChange}
					spellCheck={spellCheck}
				/>
				{error ? <p className={s.error}>{error}</p> : null}
			</div>
			{tooltip ? <p className={s.tooltip}>{tooltip}</p> : null}
		</div>
	)
}
