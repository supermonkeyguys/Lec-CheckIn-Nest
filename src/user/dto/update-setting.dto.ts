export enum Theme {
    LIGHT = 'light',
    DARK = 'dar',
    CUSTOM = 'custom'
}


export class UpdateSettingDto {
    theme?:Theme
    backgroundType?:string
    renderTime?: number
    renderInterval?:number
}