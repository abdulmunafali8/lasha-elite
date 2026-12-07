import {Component,ReactNode} from "react";
/* If a new add-on fails, it disappears quietly instead of breaking the whole page. */
export default class Safe extends Component<{children:ReactNode},{e:boolean}>{
 state={e:false};
 static getDerivedStateFromError(){return{e:true}}
 componentDidCatch(err:unknown){console.error("Safe:",err)}
 render(){return this.state.e?null:this.props.children}}
