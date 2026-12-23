/* Standalone interface controls. Load once. The host owns persistence and actions. */
document.addEventListener('click',event=>{
  const el=event.target.closest('.os-ui button')
  if(!el||el.disabled)return
  if(el.matches('.os-switch')) el.setAttribute('aria-checked',String(el.getAttribute('aria-checked')!=='true'))
  else if(el.parentElement.matches('.os-segment,[data-os-choice]')){
    for(const b of el.parentElement.querySelectorAll(':scope > button'))b.setAttribute('aria-pressed',String(b===el))
  }else if(el.matches('.os-chip[aria-pressed]'))el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'))
  else return
  el.dispatchEvent(new CustomEvent('os-change',{bubbles:true,detail:{value:el.value,selected:el.matches('[aria-pressed=true],[aria-checked=true]')}}))
})
