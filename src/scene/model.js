import * as K from '../render/kit.js'
import {shell} from './shell.js'
import {living} from './living.js'
import {loggia} from './loggia.js'
import {wet} from './wet.js'
import {bedrooms} from './bedrooms.js'
export {home,scene,roof,outside} from '../render/kit.js'
let made=false
export function make(){
 if(made)return
 made=true
 shell()
 living()
 loggia()
 wet(K)
 bedrooms(K)
 K.scene.updateMatrixWorld(true)
}
