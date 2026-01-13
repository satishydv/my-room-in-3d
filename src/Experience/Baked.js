import * as THREE from 'three'

import Experience from './Experience.js'
import vertexShader from './shaders/baked/vertex.glsl'
import fragmentShader from './shaders/baked/fragment.glsl'

export default class Baked {
    constructor() {
        this.experience = new Experience()
        this.resources = this.experience.resources
        this.debug = this.experience.debug
        this.scene = this.experience.scene
        this.time = this.experience.time

        // Debug
        if (this.debug) {
            this.debugFolder = this.debug.addFolder({
                title: 'baked',
                expanded: true
            })
        }

        this.setModel()
        this.setGuitar()
    }

    setGuitar() {
        this.guitar = {}
        this.guitar.color = '#ffcc00'

        // Material
        this.guitar.material = new THREE.MeshStandardMaterial({
            color: this.guitar.color,
            metalness: 1,
            roughness: 0.2,
            emissive: '#ff6600',
            emissiveIntensity: 0.5
        })

        // Light
        this.guitar.light = new THREE.PointLight(this.guitar.color, 2, 2)
        this.scene.add(this.guitar.light)

        // Debug
        if (this.debug) {
            this.guitarFolder = this.debug.addFolder({
                title: 'guitar',
                expanded: true
            })

            this.guitarFolder.addInput(this.guitar, 'color', { view: 'color' }).on('change', () => {
                this.guitar.material.color.set(this.guitar.color)
                this.guitar.light.color.set(this.guitar.color)
            })

            this.guitarFolder.addInput(this.guitar.material, 'emissiveIntensity', { min: 0, max: 5 })
            this.guitarFolder.addInput(this.guitar.light, 'intensity', { min: 0, max: 10 })
        }
    }

    setModel() {
        this.model = {}

        this.model.mesh = this.resources.items.roomModel.scene.children[0]

        this.model.bakedDayTexture = this.resources.items.bakedDayTexture
        this.model.bakedDayTexture.encoding = THREE.sRGBEncoding
        this.model.bakedDayTexture.flipY = false

        this.model.bakedNightTexture = this.resources.items.bakedNightTexture
        this.model.bakedNightTexture.encoding = THREE.sRGBEncoding
        this.model.bakedNightTexture.flipY = false

        this.model.bakedNeutralTexture = this.resources.items.bakedNeutralTexture
        this.model.bakedNeutralTexture.encoding = THREE.sRGBEncoding
        this.model.bakedNeutralTexture.flipY = false

        this.model.lightMapTexture = this.resources.items.lightMapTexture
        this.model.lightMapTexture.flipY = false

        this.colors = {}
        this.colors.tv = '#ff115e'
        this.colors.desk = '#ff6700'
        this.colors.pc = '#0082ff'

        this.model.material = new THREE.ShaderMaterial({
            uniforms:
            {
                uBakedDayTexture: { value: this.model.bakedDayTexture },
                uBakedNightTexture: { value: this.model.bakedNightTexture },
                uBakedNeutralTexture: { value: this.model.bakedNeutralTexture },
                uLightMapTexture: { value: this.model.lightMapTexture },

                uNightMix: { value: 1 },
                uNeutralMix: { value: 0 },

                uLightTvColor: { value: new THREE.Color(this.colors.tv) },
                uLightTvStrength: { value: 1.47 },

                uLightDeskColor: { value: new THREE.Color(this.colors.desk) },
                uLightDeskStrength: { value: 1.9 },

                uLightPcColor: { value: new THREE.Color(this.colors.pc) },
                uLightPcStrength: { value: 1.4 }
            },
            vertexShader: vertexShader,
            fragmentShader: fragmentShader
        })

        this.model.mesh.traverse((_child) => {
            if (_child instanceof THREE.Mesh) {
                if (_child.name.toLowerCase().includes('guitar')) {
                    _child.material = this.guitar.material

                    // Position light and debug
                    const worldPosition = new THREE.Vector3()
                    _child.getWorldPosition(worldPosition)
                    this.guitar.light.position.copy(worldPosition)
                    this.guitar.light.position.y += 0.5

                    if (this.debug) {
                        this.guitarFolder.addInput(this.guitar.light.position, 'x', { min: -5, max: 5 })
                        this.guitarFolder.addInput(this.guitar.light.position, 'y', { min: -5, max: 5 })
                        this.guitarFolder.addInput(this.guitar.light.position, 'z', { min: -5, max: 5 })
                    }
                }
                else {
                    _child.material = this.model.material
                }
            }
        })

        this.scene.add(this.model.mesh)

        // Debug
        if (this.debug) {
            this.debugFolder
                .addInput(
                    this.model.material.uniforms.uNightMix,
                    'value',
                    { label: 'uNightMix', min: 0, max: 1 }
                )

            this.debugFolder
                .addInput(
                    this.model.material.uniforms.uNeutralMix,
                    'value',
                    { label: 'uNeutralMix', min: 0, max: 1 }
                )

            this.debugFolder
                .addInput(
                    this.colors,
                    'tv',
                    { view: 'color' }
                )
                .on('change', () => {
                    this.model.material.uniforms.uLightTvColor.value.set(this.colors.tv)
                })

            this.debugFolder
                .addInput(
                    this.model.material.uniforms.uLightTvStrength,
                    'value',
                    { label: 'uLightTvStrength', min: 0, max: 3 }
                )

            this.debugFolder
                .addInput(
                    this.colors,
                    'desk',
                    { view: 'color' }
                )
                .on('change', () => {
                    this.model.material.uniforms.uLightDeskColor.value.set(this.colors.desk)
                })

            this.debugFolder
                .addInput(
                    this.model.material.uniforms.uLightDeskStrength,
                    'value',
                    { label: 'uLightDeskStrength', min: 0, max: 3 }
                )

            this.debugFolder
                .addInput(
                    this.colors,
                    'pc',
                    { view: 'color' }
                )
                .on('change', () => {
                    this.model.material.uniforms.uLightPcColor.value.set(this.colors.pc)
                })

            this.debugFolder
                .addInput(
                    this.model.material.uniforms.uLightPcStrength,
                    'value',
                    { label: 'uLightPcStrength', min: 0, max: 3 }
                )
        }
    }

    update() {
        if (this.guitar && this.guitar.material) {
            this.guitar.material.emissiveIntensity = 0.5 + Math.sin(this.time.elapsed * 0.002) * 0.3
        }
    }
}