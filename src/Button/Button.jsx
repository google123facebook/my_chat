import './Button.css'

export default function Button({className, children, onClick, style}) {

    const str = `Button ${className? className: ""}`;
    return (
        <button style={style} className={str} onClick={onClick}>{children}</button>
    )
}