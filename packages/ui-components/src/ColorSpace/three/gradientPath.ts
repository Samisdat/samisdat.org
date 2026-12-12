import {
    BufferAttribute,
    CatmullRomCurve3,
    Group,
    Mesh,
    MeshBasicMaterial,
    SphereGeometry,
    SRGBColorSpace,
    TubeGeometry,
    Vector3,
} from 'three';

import { labAt, type GradientSpace } from '../color/gradient';
import { clamp01, linearToSrgb, oklabToLinearSrgb, type Rgb } from '../color/oklab';
import { cubePos, labPos, type GamutModel } from './gamutGeometry';

const SEGMENTS = 64;
const RADIAL = 8;
const RADIUS = 0.06;

/**
 * The way a gradient takes through a body: a tube colored with the mixed colors, a dot at each end.
 * In the cube the sRGB coordinates place it, in the OK body the OKLab ones.
 */
export const createGradientPath = (model: GamutModel) => {
    const group = new Group();
    // drawn after the see-through body and over it, so the way stays crisp inside
    const onTop = { transparent: true, depthTest: false };
    const tube = new Mesh(undefined, new MeshBasicMaterial({ vertexColors: true, ...onTop }));
    const ends = [0, 1].map(
        () => new Mesh(new SphereGeometry(RADIUS * 2.4, 16, 12), new MeshBasicMaterial({ ...onTop }))
    );
    for (const m of [tube, ...ends]) m.renderOrder = 1;
    group.add(tube, ...ends);

    const set = (space: GradientSpace, a: Rgb, b: Rgb) => {
        const samples = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
            const lab = labAt(space, a, b, i / SEGMENTS);
            const linear = oklabToLinearSrgb(lab);
            const pos = model === 'rgb' ? cubePos(linear.map(x => linearToSrgb(clamp01(x))) as Rgb) : labPos(lab);
            return { pos: new Vector3(...pos), color: linear.map(clamp01) };
        });
        tube.geometry.dispose();
        const geometry = new TubeGeometry(new CatmullRomCurve3(samples.map(s => s.pos)), SEGMENTS, RADIUS, RADIAL);
        // TubeGeometry lays out (SEGMENTS + 1) rings of (RADIAL + 1) vertices
        const colors = samples.flatMap(s => Array.from({ length: RADIAL + 1 }, () => s.color).flat());
        geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
        tube.geometry = geometry;
        [a, b].forEach((c, i) => {
            ends[i].position.copy(samples[i * SEGMENTS].pos);
            (ends[i].material as MeshBasicMaterial).color.setRGB(...c, SRGBColorSpace);
        });
    };

    return { group, set };
};
