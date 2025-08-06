import { useState } from "react"

export default function Textexpander({defaultOpen=false,buttonColor="blue",displayText}){
    const expandstyle={
        whiteSpace: "normal",
    }
    const collapseStyle={
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    }
    const [isExpand,setisExpand]=useState(defaultOpen);
    return (
    <div>
        <p style={isExpand ? expandstyle:collapseStyle}>{displayText}</p>
        <span style={{color:buttonColor,cursor:"pointer"}}><a onClick={()=>setisExpand((isExpand)=>!isExpand)}>{isExpand ? "Show Less ": "Show More"}</a></span>
    </div>
    )
}