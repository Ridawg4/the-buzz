function DjActionsListItem({actionName, actionImg, additionalClassName, setActiveModal, ident, selectedItem}) {


    return(
        <div className={ident === selectedItem ? "actions-page-list-item " + additionalClassName + " active" : "actions-page-list-item " + additionalClassName}
             onClick={()=>setActiveModal(ident)}>
            <img src={actionImg} className="actions-page-list-item-img"/>
            <h3 id={actionName}>{actionName}</h3>
        </div>)
}

export default DjActionsListItem;