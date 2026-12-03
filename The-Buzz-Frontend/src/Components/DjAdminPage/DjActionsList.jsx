import leftArrowIcon from '../../assets/leftArrowIcon.svg'
import rightArrowIcon from '../../assets/rightArrowIcon.svg'
import {useState} from "react";

function DjActionsList({children, additionalClassName,  setIsHidden}) {


    const isImageLeftOrRightArrow = () => {
        if(additionalClassName === "") {
            return (<img src={leftArrowIcon} className="actions-page-list-item-img"/>)
        } else {
            return (<img src={rightArrowIcon} className="actions-page-list-item-img"/>)
        }
    }

    return (<div className={"actions-page-list " + additionalClassName}>
        <div className={"actions-page-list-item " + additionalClassName} onClick={() => {
            setIsHidden()
        }}>
            {isImageLeftOrRightArrow()}
            <h3 id="action-list-shrink-button">Hide</h3>
        </div>
        {children}
    </div>)

}

export default DjActionsList;