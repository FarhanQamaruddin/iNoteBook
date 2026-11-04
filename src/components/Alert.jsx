import React from 'react'

const Alert = (props) => {
     const capitalize = (word) => {
        if (word === "danger") {
            return "Error";
        }
        const lower = word.toLowerCase();
        return lower.charAt(0).toUpperCase() + lower.slice(1);
    }
    return (
        <div className="nb-alert-slot">
        {props.alert && <div key={`${props.alert.type}-${props.alert.message}`} className={`alert alert-${props.alert.type} fade show`} role="alert">
                <strong>{capitalize(props.alert.type)}</strong> <span>{props.alert.message}</span>
        </div>}
        </div>
    )
}

export default Alert
