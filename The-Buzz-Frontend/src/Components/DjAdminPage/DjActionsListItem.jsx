function DjActionsListItem({actionName}) {


    return(<div className="actions-page-list-item">
            <h4 id={actionName}>{actionName}</h4>
        </div>)
}

export default DjActionsListItem;