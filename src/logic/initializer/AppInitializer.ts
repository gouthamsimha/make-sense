import {updateWindowSize} from '../../store/general/actionCreators';
import {ContextManager} from '../context/ContextManager';
import {store} from '../../index';
import {PlatformUtil} from '../../utils/PlatformUtil';
import {PlatformModel} from '../../staticModels/PlatformModel';
import {EventType} from '../../data/enums/EventType';
import {GeneralSelector} from '../../store/selectors/GeneralSelector';
import {LabelsSelector} from '../../store/selectors/LabelsSelector';

export class AppInitializer {
    public static inti():void {
        AppInitializer.handleResize();
        AppInitializer.detectDeviceParams();
        AppInitializer.handleAccidentalPageExit();
        window.addEventListener(EventType.RESIZE, AppInitializer.handleResize);
        window.addEventListener(EventType.MOUSE_WHEEL, AppInitializer.disableGenericScrollZoom,{passive:false});
        window.addEventListener(EventType.KEY_DOWN, AppInitializer.disableUnwantedKeyBoardBehaviour);
        window.addEventListener(EventType.KEY_PRESS, AppInitializer.disableUnwantedKeyBoardBehaviour);
        ContextManager.init();
    }

    private static hasUnsavedProgress(): boolean {
        const projectType = GeneralSelector.getProjectType();
        if (projectType == null) {
            return false;
        }

        const imagesData = LabelsSelector.getImagesData();
        if (imagesData.length === 0) {
            return false;
        }

        // Check if any image has labels/annotations
        return imagesData.some(image => 
            image.labelRects.length > 0 ||
            image.labelPoints.length > 0 ||
            image.labelLines.length > 0 ||
            image.labelPolygons.length > 0 ||
            image.labelNameIds.length > 0
        );
    }

    private static handleAccidentalPageExit = () => {
        window.onbeforeunload = (event) => {
            if (AppInitializer.hasUnsavedProgress()) {
                // Modern browsers ignore custom messages and show their own
                // but we still need to set returnValue to trigger the dialog
                event.preventDefault();
                event.returnValue = 'You have unsaved progress. Are you sure you want to leave?';
                return event.returnValue;
            }
        }
    };

    private static handleResize = () => {
        store.dispatch(updateWindowSize({
            width: window.innerWidth,
            height: window.innerHeight
        }));
    };

    private static disableUnwantedKeyBoardBehaviour = (event: KeyboardEvent) => {
        if (['=', '+', '-'].includes(event.key)) {
            if (event.ctrlKey || (PlatformModel.isMac && event.metaKey)) {
                event.preventDefault();
            }
        }
    };

    private static disableGenericScrollZoom = (event: MouseEvent) => {
        if (event.ctrlKey || (PlatformModel.isMac && event.metaKey)) {
            event.preventDefault();
        }
    };

    private static detectDeviceParams = () => {
        const userAgent: string = window.navigator.userAgent;
        PlatformModel.mobileDeviceData = PlatformUtil.getMobileDeviceData(userAgent);
        PlatformModel.isMac = PlatformUtil.isMac(userAgent);
        PlatformModel.isSafari = PlatformUtil.isSafari(userAgent);
        PlatformModel.isFirefox = PlatformUtil.isFirefox(userAgent);
    };
}