import{V as p,M as A,O as Zi,B as Gt,F as At,S as Bt,U as Hs,a as Ct,W as Ws,H as _s,N as $i,C as Ki,b as V,A as Ye,c as Kt,R as ji,d as Qi,e as Ji,L as tn,f as en,g as sn,h as Pi,i as on,j as nn,k as Ti,l as Os,m as an,n as rn,o as Mo,p as ln,q as ki,r as Ai,D as de,s as wo,t as Eo,u as cn,v as hn,w as un,x as ut,G as J,Q as _e,y as dt,E as Fi,z as B,I as dn,P as pn,J as Bo,K as mn,T as fn,X as Ri,Y as as,Z as St,_ as pt,$ as zt,a0 as Ne,a1 as be,a2 as Ft,a3 as Ys,a4 as gn,a5 as kt,a6 as Io,a7 as Go,a8 as Ue,a9 as qs,aa as Xs,ab as ls,ac as vn,ad as re,ae as wn,af as So,ag as yn,ah as bn,ai as Mn}from"./three-rBc5tkzI.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))s(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const n of i.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&s(n)}).observe(document,{childList:!0,subtree:!0});function e(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(o){if(o.ep)return;o.ep=!0;const i=e(o);fetch(o.href,i)}})();const Pe=["red","green","blue","yellow"],Sn={red:0,green:1,blue:2,yellow:3},yo={valley:{ru:"Бесцветная долина",en:"Colorless Valley",display:"Colorless Valley • Бесцветная долина"},forest:{ru:"Изумрудный лес",en:"Emerald Forest",display:"Emerald Forest • Изумрудный лес"},coast:{ru:"Лазурное побережье",en:"Azure Coast",display:"Azure Coast • Лазурное побережье"},village:{ru:"Янтарная деревня",en:"Amber Village",display:"Amber Village • Янтарная деревня"},mountains:{ru:"Распущенные горы",en:"Unraveled Mountains",display:"Unraveled Mountains • Распущенные горы"},tree:{ru:"Древо Нитей",en:"The Great Tree of Threads",display:"The Great Tree of Threads • Древо Нитей"}},Zs={low:{pixelRatioCap:1,shadowQuality:"low",shadowMapSize:512,postProcessing:!1,microfiberDensity:.45,drawDistance:210,grassRatio:.4},medium:{pixelRatioCap:1.5,shadowQuality:"medium",shadowMapSize:1024,postProcessing:!0,microfiberDensity:.8,drawDistance:270,grassRatio:.72},high:{pixelRatioCap:2,shadowQuality:"high",shadowMapSize:2048,postProcessing:!0,microfiberDensity:1,drawDistance:340,grassRatio:1},ultra:{pixelRatioCap:2,shadowQuality:"high",shadowMapSize:2048,postProcessing:!0,microfiberDensity:1.35,drawDistance:420,grassRatio:1}};function Cn(){return{graphicsPreset:"high",microfiberDensity:1,shadowQuality:"high",postProcessing:!0,masterVolume:.8,musicVolume:.7,sfxVolume:.85,mouseSensitivity:1,showFps:!1}}function xn(){return{origins:{red:new p(0,6,98),green:new p(-76,8,12),blue:new p(78,8,18),yellow:new p(0,10,12)},radii:{red:14,green:0,blue:0,yellow:0},targets:{red:14,green:0,blue:0,yellow:0},unlocked:{red:!1,green:!1,blue:!1,yellow:!1}}}const Di={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Xe{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Pn=new Zi(-1,1,1,-1,0,1);class Tn extends Gt{constructor(){super(),this.setAttribute("position",new At([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new At([0,2,0,0,2,0],2))}}const kn=new Tn;class Co{constructor(t){this._mesh=new A(kn,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Pn)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class Li extends Xe{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Bt?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Hs.clone(t.uniforms),this.material=new Bt({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Co(this.material)}render(t,e,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Vo extends Xe{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,s){const o=t.getContext(),i=t.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let n,r;this.inverse?(n=0,r=1):(n=1,r=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),i.buffers.stencil.setFunc(o.ALWAYS,n,4294967295),i.buffers.stencil.setClear(r),i.buffers.stencil.setLocked(!0),t.setRenderTarget(s),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(o.EQUAL,1,4294967295),i.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),i.buffers.stencil.setLocked(!0)}}class An extends Xe{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class Fn{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const s=t.getSize(new Ct);this._width=s.width,this._height=s.height,e=new Ws(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:_s}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Li(Di),this.copyPass.material.blending=$i,this.clock=new Ki}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let s=!1;for(let o=0,i=this.passes.length;o<i;o++){const n=this.passes[o];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),n.render(this.renderer,this.writeBuffer,this.readBuffer,t,s),n.needsSwap){if(s){const r=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(r.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(r.EQUAL,1,4294967295)}this.swapBuffers()}Vo!==void 0&&(n instanceof Vo?s=!0:n instanceof An&&(s=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new Ct);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const s=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(s,o),this.renderTarget2.setSize(s,o);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(s,o)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Rn extends Xe{constructor(t,e,s=null,o=null,i=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=s,this.clearColor=o,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new V}render(t,e,s){const o=t.autoClear;t.autoClear=!1;let i,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(i=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:s),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),t.autoClear=o}}const Dn={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new V(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class He extends Xe{constructor(t,e,s,o){super(),this.strength=e!==void 0?e:1,this.radius=s,this.threshold=o,this.resolution=t!==void 0?new Ct(t.x,t.y):new Ct(256,256),this.clearColor=new V(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new Ws(i,n,{type:_s}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const f=new Ws(i,n,{type:_s});f.texture.name="UnrealBloomPass.h"+u,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);const d=new Ws(i,n,{type:_s});d.texture.name="UnrealBloomPass.v"+u,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),i=Math.round(i/2),n=Math.round(n/2)}const r=Dn;this.highPassUniforms=Hs.clone(r.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Bt({uniforms:this.highPassUniforms,vertexShader:r.vertexShader,fragmentShader:r.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new Ct(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new p(1,1,1),new p(1,1,1),new p(1,1,1),new p(1,1,1),new p(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=Di;this.copyUniforms=Hs.clone(h.uniforms),this.blendMaterial=new Bt({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:Ye,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new V,this.oldClearAlpha=1,this.basic=new Kt,this.fsQuad=new Co(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let s=Math.round(t/2),o=Math.round(e/2);this.renderTargetBright.setSize(s,o);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(s,o),this.renderTargetsVertical[i].setSize(s,o),this.separableBlurMaterials[i].uniforms.invSize.value=new Ct(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2)}render(t,e,s,o,i){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const n=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),i&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=s.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let r=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=r.texture,this.separableBlurMaterials[l].uniforms.direction.value=He.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=He.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),r=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(s),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=n}getSeparableBlurMaterial(t){const e=[];for(let s=0;s<t;s++)e.push(.39894*Math.exp(-.5*s*s/(t*t))/t);return new Bt({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new Ct(.5,.5)},direction:{value:new Ct(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new Bt({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}He.BlurDirectionX=new Ct(1,0);He.BlurDirectionY=new Ct(0,1);const Ln={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class zn extends Xe{constructor(){super();const t=Ln;this.uniforms=Hs.clone(t.uniforms),this.material=new ji({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new Co(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,s){this.uniforms.tDiffuse.value=s.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},Qi.getTransfer(this._outputColorSpace)===Ji&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===tn?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===en?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===sn?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Pi?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===on?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===nn&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}function En(a){let t=a>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function $(a){return a<0?0:a>1?1:a}function Yt(a,t,e){const s=$((e-a)/(t-a));return s*s*(3-2*s)}function Ve(a,t,e,s,o){const i=(a%e+e)%e,n=(t%s+s)%s;let r=Math.imul(i,374761393)+Math.imul(n,668265263)+Math.imul(o,1442695041);return r=(r^r>>>13)>>>0,r=Math.imul(r,1274126177)>>>0,((r^r>>>16)>>>0)/4294967296}function Oe(a,t,e,s,o){const i=a*e,n=t*s,r=Math.floor(i),l=Math.floor(n),c=i-r,h=n-l,u=c*c*(3-2*c),f=h*h*(3-2*h),d=Ve(r,l,e,s,o),m=Ve(r+1,l,e,s,o),g=Ve(r,l+1,e,s,o),b=Ve(r+1,l+1,e,s,o),v=d+(m-d)*u,x=g+(b-g)*u;return v+(x-v)*f}function Xt(a,t,e,s,o){let i=0,n=.5,r=e,l=0;for(let c=0;c<s;c++)i+=n*Oe(a,t,r,r,o+c*31),l+=n,n*=.5,r*=2;return i/l}function Bn(){return new Promise(a=>{typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>a()):setTimeout(a,0)})}function ds(a){const t=document.createElement("canvas");return t.width=a,t.height=a,t}function Te(a){const t=a*a;return{height:new Float32Array(t),ao:new Float32Array(t),albedoTint:new Float32Array(t*3),roughness:new Float32Array(t)}}function ke(a,t,e,s,o,i){const n=En(s),{height:r,albedoTint:l,roughness:c}=t;for(let h=0;h<e;h++){let u=n()*a,f=n()*a,d=n()*Math.PI*2;const m=6+Math.floor(n()*14),g=(n()-.5)*.36,b=(n()-.45)*i,v=o*(.45+n()*.55);for(let x=0;x<m;x++){const w=x/m,S=Math.sin(w*Math.PI),y=(Math.round(u)%a+a)%a,M=(Math.round(f)%a+a)%a*a+y;r[M]=$(r[M]+v*S);const R=M*3;l[R]=$(l[R]+b*S),l[R+1]=$(l[R+1]+b*.97*S),l[R+2]=$(l[R+2]+b*.93*S),c[M]=$(c[M]-.03*S),d+=g+(n()-.5)*.16,u+=Math.cos(d)*1.1,f+=Math.sin(d)*1.1}}}function In(a){const t=Te(a),e=10,s=8,{height:o,ao:i,albedoTint:n,roughness:r}=t;for(let l=0;l<a;l++){const c=l/a;for(let h=0;h<a;h++){const u=h/a,f=l*a+h,d=(Oe(u,c,4,4,17)-.5)*.012,m=(Oe(u,c,4,4,29)-.5)*.012,g=(u+d+1)%1,v=(c+m+1)%1*s,x=Math.floor(v),w=v-x,S=(x&1)*.5,y=g*e+S,P=Math.floor(y),M=y-P,R=(M-.5)/.48,k=(w-.52)/.44,T=R*R*.92+k*k*1.08,F=T<1?Math.pow(1-T,.58):0,D=Math.abs((M-.5)*.85-(w-.52)*.65),L=Math.abs((M-.5)*.85+(w-.48)*.72),H=D<.25?Math.sqrt(Math.max(0,1-(D/.25)**2)):0,G=L<.22?Math.sqrt(Math.max(0,1-(L/.22)**2)):0,j=Math.abs(w-.16)/.18,W=j<1?Math.sqrt(Math.max(0,1-j*j))*(.68+.32*Math.sin(M*Math.PI)):0,_=Math.sin((M*26+w*22)*1.05)*.11,N=Math.sin((M*30-w*14)*1)*.08,X=Math.max(F*.76+H*(.3+_*.8),F*.66+G*(.22-_*.45),W*(.66+N)),I=Yt(.02,.2,w)*Yt(.99,.8,w),q=Yt(.02,.18,M)*Yt(.98,.82,M),et=Math.max(I*q,W*.68),at=(Xt(u,c,32,3,103)-.5)*.05,mt=$(.12+X*.84+at),xt=$(.46+.28*et+.26*Yt(.12,.86,X));o[f]=mt,i[f]=xt;const yt=(Ve(P,x,e,s,43)-.5)*.04,Q=$(.58+xt*.3+mt*.1+yt),tt=f*3;n[tt]=$(Q*1.01),n[tt+1]=$(Q*.99),n[tt+2]=$(Q*.96),r[f]=$(.96-mt*.1)}}return ke(a,t,1100,773,.036,.045),t}function Gn(a){const t=Te(a),e=3,s=4,{height:o,ao:i,albedoTint:n,roughness:r}=t;for(let l=0;l<a;l++){const c=l/a,h=c*s*Math.PI*2;for(let u=0;u<a;u++){const f=u/a,d=l*a+u,m=f*e%1;let g=.16,b=.52;const v=Math.min(m,1-m);if(v<.2){const k=.5+.5*Math.sin(c*20*Math.PI*2),T=Yt(0,.09,v)*(1-Yt(.12,.2,v)),F=.24+T*(.28+.14*k);g=Math.max(g,F),b=Math.max(b,.58+T*.24*k)}const x=.155;for(let k=0;k<3;k++){const T=h+k*Math.PI*2/3,F=.5+Math.sin(T)*.21,D=Math.cos(T),L=Math.abs(m-F);if(L<x){const H=L/x,G=Math.sqrt(Math.max(0,1-H*H)),j=Math.cos(T)*.21*s*2.4,W=c*46+(m-F)*(18-j*4),_=Math.sin(W*Math.PI)*.09,N=.56+.26*D,X=G*N+_*G;X>g&&(g=X,b=$(.58+.22*(D*.5+.5)+.2*G))}}const w=(Xt(f,c,28,3,211)-.5)*.06,S=$(g+w),y=$(b);o[d]=S,i[d]=y;const P=(Xt(f,c,10,2,223)-.5)*.06,M=$(.56+y*.34+S*.08+P),R=d*3;n[R]=$(M*1.005),n[R+1]=$(M*.99),n[R+2]=$(M*.96),r[d]=$(.96-S*.09)}}return ke(a,t,1100,883,.036,.045),t}function Vn(a){const t=Te(a),{height:e,ao:s,albedoTint:o,roughness:i}=t;for(let n=0;n<a;n++){const r=n/a;for(let l=0;l<a;l++){const c=l/a,h=n*a+l,u=(Xt(c,r,4,3,313)-.5)*.1,f=(Xt(c,r,4,3,337)-.5)*.1,d=(c+u+1)%1,m=(r+f+1)%1,g=Xt(d,m,6,4,353),b=Xt(c,r,14,3,367),v=Xt(d,m,32,3,383),x=Oe(c,r,64,64,397),w=$(.38+g*.18+b*.18+v*.16+x*.1),S=$(.86+g*.08+b*.06);e[h]=w,s[h]=S;const y=(g-.5)*.08+(b-.5)*.06+(v-.5)*.04,P=$(.91+y),M=h*3;o[M]=$(P*1.004),o[M+1]=$(P),o[M+2]=$(P*.99),i[h]=$(.97-v*.05)}}return ke(a,t,2600,929,.032,.028),t}function Wn(a){const t=Te(a),{height:e,ao:s,albedoTint:o,roughness:i}=t;for(let n=0;n<a;n++){const r=n/a;for(let l=0;l<a;l++){const c=l/a,h=n*a+l,u=Xt(c,r,6,4,401),f=Xt(c,r,20,3,419),d=Xt(c,r,48,2,431),m=Math.pow(Oe(c,r,14,14,443),2.5)*.16,g=$(.32+u*.32+f*.24+d*.14-m),b=$(.72+u*.16+f*.12-m*.45);e[h]=g,s[h]=b;const v=(u-.5)*.12+(f-.5)*.06,x=$(.8+v+(g-.5)*.12),w=h*3;o[w]=$(x*1.005),o[w+1]=$(x*.992),o[w+2]=$(x*.965),i[h]=$(.96-d*.06)}}return ke(a,t,2400,991,.055,.055),t}function _n(a){const t=Te(a),{height:e,ao:s,albedoTint:o,roughness:i}=t;for(let n=0;n<a;n++){const r=n/a;for(let l=0;l<a;l++){const c=l/a,h=n*a+l,u=Math.floor(c*2),f=Math.floor(r*2),d=c*2%1,m=r*2%1,g=(u+f&1)===0?.038:-.042,b=Math.sin(c*56*Math.PI*2),v=Math.sin(r*56*Math.PI*2),x=.04*(b*v),w=Xt(c,r,10,3,509)*.14,S=Math.min(d,1-d),y=Math.min(m,1-m),P=Math.min(S,y),M=1-Yt(0,.045,P),R=Yt(.02,.16,P)*.16;let k=.44+w+x+R-M*.28,T=.86-M*.3,F=0;const D=12;if(S<.095){const G=r*D%1,j=Math.abs((d<.5?d:d-1)-(G-.5)*.16),W=Math.abs((d<.5?d:d-1)+(G-.5)*.16),_=Math.min(j,W),N=Yt(.088,.068,S);if(_<.022&&N>.01){const X=Math.sqrt(Math.max(0,1-(_/.022)**2))*N,I=.54+X*.42;I>k&&(k=I,F=X,T=Math.max(T,.82+X*.18))}}if(y<.095){const G=c*D%1,j=Math.abs((m<.5?m:m-1)-(G-.5)*.16),W=Math.abs((m<.5?m:m-1)+(G-.5)*.16),_=Math.min(j,W),N=Yt(.088,.068,y);if(_<.022&&N>.01){const X=Math.sqrt(Math.max(0,1-(_/.022)**2))*N,I=.54+X*.42;I>k&&(k=I,F=Math.max(F,X),T=Math.max(T,.82+X*.18))}}e[h]=$(k),s[h]=$(T);const L=$(.66+T*.22+g+x*.4),H=h*3;o[H]=$(L*1.01+F*.14),o[H+1]=$(L*.99+F*.12),o[H+2]=$(L*.95+F*.08),i[h]=$(.95-F*.1-x*.03)}}return ke(a,t,1100,1031,.038,.045),t}function Nn(a){const t=Te(a),e=6,{height:s,ao:o,albedoTint:i,roughness:n}=t;for(let r=0;r<a;r++){const l=r/a;for(let c=0;c<a;c++){const h=c/a,u=r*a+c,f=Math.sin(l*Math.PI*2*2)*.022+(Oe(h,l,4,4,601)-.5)*.026,d=(h+f+1)%1,m=d*e%1,g=Math.floor(d*e),b=Math.abs(m-.5)*2,v=b<.96?Math.sqrt(Math.max(0,1-(b/.96)**2)):0,x=(g&1)===0?1:-1,w=Math.sin(l*18*Math.PI*2+m*x*Math.PI*6),S=Math.sin(l*42*Math.PI*2+m*x*Math.PI*14)*.045,y=.78+.22*(w*.5+.5),P=(Xt(h,l,24,3,617)-.5)*.07,M=$(.1+v*y*.82+S*v+P),R=$(.42+v*.48+w*.08*v);s[u]=M,o[u]=R;const k=(Ve(g,0,e,1,631)-.5)*.08,T=$(.52+R*.38+M*.08+k),F=u*3;i[F]=$(T*1.015),i[F+1]=$(T*.98),i[F+2]=$(T*.93),n[u]=$(.96-M*.09)}}return ke(a,t,1e3,1103,.04,.048),t}function Un(a){const t=Te(a),{height:e,ao:s,albedoTint:o,roughness:i}=t;for(let n=0;n<a;n++){const r=n/a;for(let l=0;l<a;l++){const c=l/a,h=n*a+l,u=c-.5,f=u*(1-.35*r),m=f*30%1,g=Math.abs((m+1)%1-.5)*2,b=Math.sqrt(Math.max(0,1-g*g*.86)),v=Math.exp(-Math.pow(u*8.5,2))*.16,x=.5+.5*Math.sin(r*24*Math.PI*2+f*14),w=Yt(.41,.49,Math.abs(u))+Yt(.85,.96,r),S=$(w)*(.5+.5*Math.sin((c+r)*34*Math.PI*2))*.24,y=$(.28+b*.46+v+S+x*.05),P=$(.68+b*.26+v*.35);e[h]=y,s[h]=P;const M=.86+.14*r,R=$((.72+P*.22+S*.1)*M),k=h*3;o[k]=$(R*1.01),o[k+1]=$(R*.995),o[k+2]=$(R*.97),i[h]=$(.88-b*.12-S*.04)}}return ke(a,t,520,1217,.028,.036),t}function Hn(a,t,e,s){const{height:o,albedoTint:i,roughness:n}=t,r=ds(a),l=r.getContext("2d"),c=l.createImageData(a,a),h=c.data,u=ds(a),f=u.getContext("2d"),d=f.createImageData(a,a),m=d.data,g=ds(a),b=g.getContext("2d"),v=b.createImageData(a,a),x=v.data,w=ds(a),S=w.getContext("2d"),y=S.createImageData(a,a),P=y.data,M=a-1,k=(a&M)===0?F=>F&M:F=>(F%a+a)%a;for(let F=0;F<a;F++){const D=k(F-1)*a,L=F*a,H=k(F+1)*a;for(let G=0;G<a;G++){const j=L+G,W=j*4,_=j*3;h[W]=Math.round($(i[_])*255),h[W+1]=Math.round($(i[_+1])*255),h[W+2]=Math.round($(i[_+2])*255),h[W+3]=255;const N=Math.round($(o[j])*255);m[W]=N,m[W+1]=N,m[W+2]=N,m[W+3]=255;const X=Math.round($(n[j])*255);x[W]=X,x[W+1]=X,x[W+2]=X,x[W+3]=255;const I=k(G-1),q=k(G+1),et=o[D+I],at=o[D+G],mt=o[D+q],xt=o[L+I],yt=o[L+q],Q=o[H+I],tt=o[H+G],it=o[H+q],lt=mt+2*yt+it-(et+2*xt+Q),ft=Q+2*tt+it-(et+2*at+mt),Rt=-lt*e,gt=ft*e,Et=1,Vt=1/Math.sqrt(Rt*Rt+gt*gt+Et*Et);P[W]=Math.round((Rt*Vt*.5+.5)*255),P[W+1]=Math.round((gt*Vt*.5+.5)*255),P[W+2]=Math.round((Et*Vt*.5+.5)*255),P[W+3]=255}}l.putImageData(c,0,0),f.putImageData(d,0,0),b.putImageData(v,0,0),S.putImageData(y,0,0);const T=(F,D)=>{const L=new Ti(F);return L.wrapS=Os,L.wrapT=Os,L.generateMipmaps=!0,L.minFilter=an,L.magFilter=rn,L.anisotropy=s,L.colorSpace=D?Mo:ln,L.needsUpdate=!0,L};return{albedo:T(r,!0),normalMap:T(w,!1),bumpMap:T(u,!1),roughnessMap:T(g,!1)}}const Wo=new WeakMap;function On(a,t,e=t){if(t===1&&e===1)return a;let s=Wo.get(a);s||(s=new Map,Wo.set(a,s));const o=`${t.toFixed(3)}x${e.toFixed(3)}`,i=s.get(o);if(i)return i;const n=l=>{const c=l.clone();return c.repeat.set(t,e),c.wrapS=Os,c.wrapT=Os,c.colorSpace=l.colorSpace,c.anisotropy=l.anisotropy,c.needsUpdate=!0,c},r={albedo:n(a.albedo),normalMap:n(a.normalMap),bumpMap:n(a.bumpMap),roughnessMap:n(a.roughnessMap)};return s.set(o,r),r}const _o=[{kind:"knit",label:"Crocheting amigurumi wool loops...",normalStrength:3.4,generate:In},{kind:"cable",label:"Braiding alpine wool ridges...",normalStrength:3.5,generate:Gn},{kind:"woven",label:"Weaving soft mossy wool hills...",normalStrength:1.4,generate:Vn},{kind:"felt",label:"Needle-felting plush wool fibers...",normalStrength:2.4,generate:Wn},{kind:"stitched",label:"Stitching patchwork cottage seams...",normalStrength:3,generate:_n},{kind:"barkYarn",label:"Twisting ancient gnarled roots...",normalStrength:3.4,generate:Nn},{kind:"petal",label:"Embroidering daisies and marigolds...",normalStrength:2.5,generate:Un}];async function Yn(a,t){const e=t?.resolution??512,s=Math.max(1,Math.min(16,t?.maxAnisotropy??8)),o={},i=_o.length;for(let n=0;n<i;n++){const r=_o[n];a?.(n/i,r.label),await Bn();const l=r.generate(e);o[r.kind]=Hn(e,l,r.normalStrength,s),a?.((n+1)/i,r.label)}return o}const O={uTime:{value:0},uColorOrigins:{value:[new p(0,11,98),new p(-76,8,12),new p(78,8,18),new p(0,10,12)]},uColorRadii:{value:[14,0,0,0]},uWindStrength:{value:1},uMicrofiberIntensity:{value:1},uPlayerPos:{value:new p(0,0,98)},uSunDir:{value:new p(.32,.24,-.92).normalize()},uSunColor:{value:new V("#ffd08a")},uFogColor:{value:new V("#7a8ea8")},uSunFogColor:{value:new V("#f4b87a")},uMistColor:{value:new V("#cad4e6")},uMistHeight:{value:9.8},uMistDensity:{value:.48},uAerialDensity:{value:.0046}};function No(a){a.fogColor!==void 0&&O.uFogColor.value.set(a.fogColor),a.sunFogColor!==void 0&&O.uSunFogColor.value.set(a.sunFogColor),a.mistColor!==void 0&&O.uMistColor.value.set(a.mistColor),a.mistHeight!==void 0&&(O.uMistHeight.value=a.mistHeight),a.mistDensity!==void 0&&(O.uMistDensity.value=a.mistDensity),a.aerialDensity!==void 0&&(O.uAerialDensity.value=a.aerialDensity)}function qe(a){return a===void 0||a==="always"?-1:a==="multi"?-2:typeof a=="number"?a:Sn[a]}const xo=`
vec3 tltApplyAtmosphericFog(
  vec3 col,
  vec3 worldPos,
  vec3 camPos,
  vec3 sunDir,
  vec3 coolFogCol,
  vec3 warmFogCol,
  vec3 mistCol,
  float mistHeight,
  float mistDensity,
  float aerialDensity,
  float time
) {
  vec3 toFrag = worldPos - camPos;
  float dist = length(toFrag);
  vec3 viewDir = dist > 0.001 ? toFrag / dist : vec3(0.0, 0.0, -1.0);
  float sunAlign = clamp(dot(viewDir, normalize(sunDir)), 0.0, 1.0);
  float miePhase = pow(sunAlign, 3.2);

  // 1. Directional distance aerial perspective: cool misty slate-blue away from sun -> warm peach-gold toward sun!
  float effDist = max(0.0, dist - 14.0);
  float aerialFactor = 1.0 - exp(-effDist * aerialDensity);
  // Subtle altitude thinning so sky-kissing peaks stay regal while veiled in blue-lavender distance haze
  float heightThin = exp(-max(0.0, worldPos.y - 12.0) * 0.011);
  float distFogAmt = clamp(aerialFactor * (0.48 + 0.52 * heightThin), 0.0, 0.88);
  vec3 aerialColor = mix(coolFogCol, warmFogCol, miePhase * 0.82);

  // 2. Height-based canyon/valley trough mist (y < mistHeight fills gorges with luminous cream-lavender mist!)
  float belowMist = clamp((mistHeight - worldPos.y) / max(3.0, mistHeight * 0.85), 0.0, 1.0);
  float mistSwell = belowMist * belowMist * (3.0 - 2.0 * belowMist);
  float wispMod = 0.84 + 0.16 * sin(worldPos.x * 0.075 + time * 0.22) * cos(worldPos.z * 0.065 - time * 0.16);
  float mistDistRamp = smoothstep(5.0, 42.0, dist);
  float valleyMistAmt = clamp(mistSwell * mistDistRamp * mistDensity * wispMod, 0.0, 0.84);
  vec3 valleyMistCol = mix(mistCol, warmFogCol * 1.08, miePhase * 0.55);

  vec3 res = mix(col, valleyMistCol, valleyMistAmt);
  res = mix(res, aerialColor, distFogAmt);
  return res;
}
`,Xn=[new V("#ff6e59"),new V("#6ef08d"),new V("#66d4ff"),new V("#ffd966")];function qn(a,t,e,s,o,i){const n=t>=0&&t<=3?Xn[t].clone():new V("#ffe08c"),r=`tlt_textile_v3_ch${t}_win${s?1:0}_mb${i?1:0}`;a.customProgramCacheKey=()=>r,a.onBeforeCompile=l=>{l.uniforms.uTime=O.uTime,l.uniforms.uColorOrigins=O.uColorOrigins,l.uniforms.uColorRadii=O.uColorRadii,l.uniforms.uMicrofiberIntensity=O.uMicrofiberIntensity,l.uniforms.uSunDir=O.uSunDir,l.uniforms.uSunColor=O.uSunColor,l.uniforms.uTltFogColor=O.uFogColor,l.uniforms.uTltSunFogColor=O.uSunFogColor,l.uniforms.uTltMistColor=O.uMistColor,l.uniforms.uTltMistHeight=O.uMistHeight,l.uniforms.uTltMistDensity=O.uMistDensity,l.uniforms.uTltAerialDensity=O.uAerialDensity,l.uniforms.uColorChannel={value:t},l.uniforms.uFuzzStrength={value:e},l.uniforms.uEmissiveWindow={value:s?1:0},l.uniforms.uWindowGlowColor={value:o},l.uniforms.uWaveRingTint={value:n},l.uniforms.uMacroBreakup={value:i?1:0},l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vTltWorldPos;
varying vec3 vTltWorldNormal;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vec4 tltWorldPos = vec4( transformed, 1.0 );
mat3 tltNMat = mat3( modelMatrix );
#ifdef USE_BATCHING
  tltWorldPos = batchingMatrix * tltWorldPos;
#endif
#ifdef USE_INSTANCING
  tltWorldPos = instanceMatrix * tltWorldPos;
  tltNMat = tltNMat * mat3( instanceMatrix );
#endif
tltWorldPos = modelMatrix * tltWorldPos;
vTltWorldPos = tltWorldPos.xyz;
vTltWorldNormal = normalize( tltNMat * objectNormal );`),l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vTltWorldPos;
varying vec3 vTltWorldNormal;
uniform float uTime;
uniform vec3 uColorOrigins[4];
uniform float uColorRadii[4];
uniform float uMicrofiberIntensity;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uTltFogColor;
uniform vec3 uTltSunFogColor;
uniform vec3 uTltMistColor;
uniform float uTltMistHeight;
uniform float uTltMistDensity;
uniform float uTltAerialDensity;
uniform float uColorChannel;
uniform float uFuzzStrength;
uniform float uEmissiveWindow;
uniform vec3 uWindowGlowColor;
uniform vec3 uWaveRingTint;
uniform float uMacroBreakup;

float tltHash21( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}

float tltNoise2D( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  vec2 u = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( tltHash21( i ), tltHash21( i + vec2( 1.0, 0.0 ) ), u.x ),
    mix( tltHash21( i + vec2( 0.0, 1.0 ) ), tltHash21( i + vec2( 1.0, 1.0 ) ), u.x ),
    u.y
  );
}

${xo}`).replace("#include <color_fragment>",`#include <color_fragment>
float tltWaveMask = 1.0;
float tltWaveRing = 0.0;
vec3 tltRingColor = uWaveRingTint;
{
  float edgeNoise = ( tltNoise2D( vTltWorldPos.xz * 0.21 + vec2( uTime * 0.14, -uTime * 0.11 ) ) - 0.5 ) * 3.6;
  vec3 chColors[4];
  chColors[0] = vec3( 1.0, 0.36, 0.26 );
  chColors[1] = vec3( 0.44, 0.94, 0.48 );
  chColors[2] = vec3( 0.36, 0.84, 1.0 );
  chColors[3] = vec3( 1.0, 0.80, 0.30 );

  if ( uColorChannel >= -0.5 ) {
    int ch = int( clamp( floor( uColorChannel + 0.5 ), 0.0, 3.0 ) );
    vec3 origin = uColorOrigins[0];
    float radius = uColorRadii[0];
    vec3 cTint = chColors[0];
    if ( ch == 1 ) { origin = uColorOrigins[1]; radius = uColorRadii[1]; cTint = chColors[1]; }
    else if ( ch == 2 ) { origin = uColorOrigins[2]; radius = uColorRadii[2]; cTint = chColors[2]; }
    else if ( ch == 3 ) { origin = uColorOrigins[3]; radius = uColorRadii[3]; cTint = chColors[3]; }

    vec3 d = vTltWorldPos - origin;
    float dist = length( vec3( d.x, d.y * 0.42, d.z ) ) + edgeNoise;
    if ( radius <= 0.05 ) {
      tltWaveMask = 0.0;
    } else {
      tltWaveMask = 1.0 - smoothstep( radius - 3.2, radius + 2.4, dist );
      float ringFade = smoothstep( 0.5, 4.5, radius ) * ( 1.0 - smoothstep( 228.0, 256.0, radius ) );
      float ringBand = 1.0 - smoothstep( 0.0, 4.5, abs( dist - radius ) );
      float sparkle = 0.55 + 0.45 * sin( vTltWorldPos.x * 4.5 + vTltWorldPos.z * 4.5 - uTime * 5.2 );
      tltWaveRing = ringBand * ringBand * ringFade * ( 0.72 + 0.58 * sparkle );
      tltRingColor = mix( vec3( 1.0, 0.88, 0.52 ), cTint, 0.55 );
    }
  } else if ( uColorChannel < -1.5 ) {
    tltWaveMask = 0.0;
    for ( int i = 0; i < 4; i++ ) {
      float radius = uColorRadii[i];
      if ( radius > 0.05 ) {
        vec3 d = vTltWorldPos - uColorOrigins[i];
        float dist = length( vec3( d.x, d.y * 0.42, d.z ) ) + edgeNoise;
        float m = 1.0 - smoothstep( radius - 3.6, radius + 2.6, dist );
        tltWaveMask = max( tltWaveMask, m );
        float ringFade = smoothstep( 0.5, 4.5, radius ) * ( 1.0 - smoothstep( 228.0, 256.0, radius ) );
        float ringBand = 1.0 - smoothstep( 0.0, 4.5, abs( dist - radius ) );
        float sparkle = 0.55 + 0.45 * sin( vTltWorldPos.x * 4.2 - vTltWorldPos.z * 4.2 + uTime * 5.2 );
        float rVal = ringBand * ringBand * ringFade * ( 0.72 + 0.58 * sparkle );
        if ( rVal > tltWaveRing ) {
          tltWaveRing = rVal;
          tltRingColor = mix( vec3( 1.0, 0.88, 0.52 ), chColors[i], 0.55 );
        }
      }
    }
  }

  // Soft organic dual-scale rotated world-space heather/moss breakup on terrain (zero tiling grids!)
  if ( uMacroBreakup > 0.5 ) {
    float macro1 = tltNoise2D( vTltWorldPos.xz * 0.038 );
    // Rotated secondary noise breaks up any UV axis alignment completely
    vec2 rotXZ = mat2( 0.80, -0.60, 0.60, 0.80 ) * vTltWorldPos.xz;
    float macro2 = tltNoise2D( rotXZ * 0.14 + vec2( 7.3, -4.1 ) );
    float microWool = tltNoise2D( rotXZ * 0.85 - vec2( 2.1, 5.7 ) );
    float dapple = 0.88 + 0.18 * macro1 + 0.09 * ( macro2 - 0.5 ) + 0.05 * ( microWool - 0.5 );
    vec3 mossShift = mix( vec3( 0.86, 1.03, 0.92 ), vec3( 1.02, 1.10, 0.80 ), macro1 );
    diffuseColor.rgb *= dapple * mossShift;

    // Enhance mossy-olive greens softly while keeping tan paths, cliff stone, and snow pure
    float greenOverRed = smoothstep( 0.003, 0.030, diffuseColor.g - diffuseColor.r * 1.02 );
    float greenOverBlue = smoothstep( 0.002, 0.025, diffuseColor.g - diffuseColor.b * 1.04 );
    float notSnow = 1.0 - smoothstep( 0.32, 0.50, dot( diffuseColor.rgb, vec3( 0.333 ) ) );
    float mossAmt = clamp( greenOverRed * greenOverBlue * notSnow, 0.0, 1.0 );
    vec3 oliveMoss = mix( vec3( 0.078, 0.162, 0.038 ), vec3( 0.185, 0.295, 0.068 ), macro1 );
    diffuseColor.rgb = mix( diffuseColor.rgb, max( diffuseColor.rgb * vec3( 0.94, 1.32, 0.88 ), oliveMoss ), mossAmt * 0.72 );
  }

  // Poetic cool frosted silver-blue & twilight-slate wool when unrestored (GRIS/Journey aesthetic — NEVER muddy brown!)
  float luma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  float percLuma = pow( clamp( luma, 0.0, 1.0 ), 0.58 );
  vec3 twilightSlate = vec3( 0.075, 0.105, 0.148 );
  vec3 frostedSilver = vec3( 0.42, 0.47, 0.54 );
  vec3 snowHint = vec3( 0.78, 0.83, 0.90 );
  vec3 coolFrostWool = mix( twilightSlate, frostedSilver, clamp( percLuma * 0.95 + 0.05, 0.0, 1.0 ) );
  coolFrostWool = mix( coolFrostWool, snowHint, smoothstep( 0.52, 0.82, percLuma ) );

  vec3 richRestored = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( uMacroBreakup > 0.5 ? 1.02 : 1.06 ) );
  diffuseColor.rgb = mix( coolFrostWool, richRestored, tltWaveMask );
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
if ( uMacroBreakup > 0.5 ) {
  vec2 rRot = mat2( 0.80, -0.60, 0.60, 0.80 ) * vTltWorldPos.xz;
  float rNoise = tltNoise2D( rRot * 0.18 ) * 0.6 + tltNoise2D( rRot * 0.72 ) * 0.4;
  roughnessFactor = clamp( roughnessFactor + ( rNoise - 0.5 ) * 0.12, 0.84, 0.99 );
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if ( tltWaveRing > 0.001 ) {
  float wovenSparkle = 0.65 + 0.35 * sin( vTltWorldPos.x * 8.5 ) * sin( vTltWorldPos.z * 8.5 );
  totalEmissiveRadiance += tltRingColor * tltWaveRing * 1.45 * wovenSparkle;
}
if ( uEmissiveWindow > 0.5 ) {
  float flicker = 0.93 + 0.07 * sin( uTime * 2.9 + vTltWorldPos.x * 1.6 + vTltWorldPos.z * 1.4 );
  totalEmissiveRadiance += uWindowGlowColor * ( 0.08 + 1.65 * tltWaveMask * flicker );
}`).replace("#include <opaque_fragment>",`{
  // Golden-hour sunset backlit wool microfiber rim!
  vec3 tltViewDir = normalize( vViewPosition );
  float tltNdotV = clamp( dot( normalize( normal ), tltViewDir ), 0.0, 1.0 );
  float tltFresnel = pow( 1.0 - tltNdotV, 3.0 );
  float tltCamDist = length( vViewPosition );
  float tltDistFade = smoothstep( 165.0, 5.0, tltCamDist );

  vec3 tltWorldV = normalize( cameraPosition - vTltWorldPos );
  float tltSunBack = pow( clamp( dot( -tltWorldV, uSunDir ) * 0.5 + 0.5, 0.0, 1.0 ), 2.0 );
  float tltUpCatch = clamp( normalize( vTltWorldNormal ).y * 0.45 + 0.55, 0.15, 1.0 );
  float tltMicro = 0.78 + 0.22 * tltNoise2D( vTltWorldPos.xz * 10.5 + vTltWorldPos.y * 8.0 );

  vec3 tltWarmRim = mix( diffuseColor.rgb * 1.15 + vec3( 0.22, 0.15, 0.07 ), uSunColor * 1.32, 0.62 );
  vec3 tltCoolRim = vec3( 0.26, 0.36, 0.50 );
  vec3 tltFuzzTint = mix( tltCoolRim, tltWarmRim, 0.40 + 0.60 * tltSunBack );

  float tltFuzz = tltFresnel * tltDistFade * uFuzzStrength * uMicrofiberIntensity * tltMicro * tltUpCatch;
  outgoingLight += tltFuzzTint * tltFuzz * ( 0.14 + 0.38 * tltSunBack );

  // Height-based valley/canyon mist + directional sun Mie inscattering aerial perspective!
  outgoingLight = tltApplyAtmosphericFog(
    outgoingLight,
    vTltWorldPos,
    cameraPosition,
    uSunDir,
    uTltFogColor,
    uTltSunFogColor,
    uTltMistColor,
    uTltMistHeight,
    uTltMistDensity,
    uTltAerialDensity,
    uTime
  );
}
#include <opaque_fragment>`)}}function Zn(a,t,e){const s="albedo"in a?a:a[t];if(!e)return s;const o=Array.isArray(e)?e[0]:e,i=Array.isArray(e)?e[1]:e;return On(s,o,i)}function pe(a,t,e={}){const s=Zn(a,t,e.repeat),o=e.normalScale??1.25,i=new V(e.color??"#d8d4cc"),n=e.sheenColor?new V(e.sheenColor):i.clone().lerp(new V("#f4d29b"),.34),r=new ki({color:i,map:s.albedo,normalMap:s.normalMap,normalScale:new Ct(o,o),bumpMap:s.bumpMap,bumpScale:e.bumpScale??.042,roughnessMap:s.roughnessMap,roughness:e.roughness??.92,metalness:0,sheen:e.sheen??.8,sheenRoughness:e.sheenRoughness??.78,sheenColor:n,vertexColors:e.vertexColors??!1,side:e.side??Ai,flatShading:e.flatShading??!1,emissive:e.emissive?new V(e.emissive):new V(0),emissiveIntensity:e.emissiveIntensity??1,transparent:e.transparent??!1,opacity:e.opacity??1,alphaTest:e.alphaTest??0}),l=qe(e.colorChannel),c=new V(e.windowGlowColor??"#ffad38");return qn(r,l,e.fuzzStrength??1,e.isEmissiveWindow??!1,c,e.macroBreakup??!1),r}function $n(a,t={}){let e=[96,96];if(t.repeat!==void 0){const s=Array.isArray(t.repeat)?t.repeat[0]:t.repeat,o=Array.isArray(t.repeat)?t.repeat[1]:t.repeat;e=[Math.max(s,88),Math.max(o,88)]}return pe(a,"woven",{color:"#e2dfd6",sheenColor:"#d0d9a2",sheen:.68,sheenRoughness:.86,roughness:.96,vertexColors:!0,colorChannel:"multi",fuzzStrength:.5,macroBreakup:!0,...t,normalScale:Math.min(t.normalScale??.3,.34),bumpScale:Math.min(t.bumpScale??.014,.022),repeat:e})}function nt(a,t={}){return pe(a,"knit",{color:"#d8d1c4",sheen:.86,sheenRoughness:.74,roughness:.91,normalScale:1.35,bumpScale:.048,repeat:[2,2],fuzzStrength:1.05,...t})}function Uo(a,t={}){return pe(a,"cable",{color:"#a4a6ad",sheen:.82,sheenRoughness:.78,roughness:.93,normalScale:1.35,bumpScale:.052,repeat:[3,3],fuzzStrength:.9,...t})}function Re(a,t={}){return pe(a,"felt",{color:"#ddd7ca",sheen:.92,sheenRoughness:.7,roughness:.93,normalScale:1.05,bumpScale:.036,repeat:[2,2],fuzzStrength:1.15,...t})}function Ke(a,t={}){return pe(a,"stitched",{color:"#d4c4ab",sheen:.82,sheenRoughness:.78,roughness:.92,normalScale:1.2,bumpScale:.042,repeat:[2,2],fuzzStrength:.88,...t})}function Jt(a,t={}){return pe(a,"barkYarn",{color:"#6b4d38",sheenColor:"#cfa97f",sheen:.78,sheenRoughness:.84,roughness:.95,normalScale:1.4,bumpScale:.055,repeat:[2,4],fuzzStrength:.82,...t})}function ps(a,t={}){return pe(a,"petal",{color:"#e8b948",sheen:.92,sheenRoughness:.66,roughness:.85,normalScale:1.05,bumpScale:.032,repeat:[1,1],side:de,colorChannel:"green",fuzzStrength:1.1,...t})}function Ns(a,t={}){return pe(a,"knit",{color:"#c2241d",sheenColor:"#ffad69",sheen:.9,sheenRoughness:.68,roughness:.89,normalScale:1.4,bumpScale:.052,repeat:[3,3],colorChannel:-1,fuzzStrength:1.25,...t})}function is(a={}){return new ki({color:a.color??"#141010",roughness:a.roughness??.16,metalness:a.metalness??.05,clearcoat:a.clearcoat??.95,clearcoatRoughness:a.clearcoatRoughness??.08,reflectivity:.86,emissive:a.emissive?new V(a.emissive):new V(0),emissiveIntensity:a.emissiveIntensity??1})}function Kn(a,t={}){return pe(a,"stitched",{color:"#5f5248",sheenColor:"#ffd98e",sheen:.82,sheenRoughness:.74,roughness:.88,normalScale:.95,bumpScale:.032,repeat:[1,1],colorChannel:"yellow",isEmissiveWindow:!0,windowGlowColor:"#ffb344",fuzzStrength:.72,...t})}function jn(a={}){const t=a.layerT??.55,e=a.length??.016,s=Math.min(.02,Math.max(.004,e)),o=Math.min(.02,a.shellOffset??s*t),i=qe(a.colorChannel??"always");return new Bt({uniforms:{uTime:O.uTime,uColorOrigins:O.uColorOrigins,uColorRadii:O.uColorRadii,uWindStrength:O.uWindStrength,uMicrofiberIntensity:O.uMicrofiberIntensity,uSunDir:O.uSunDir,uSunColor:O.uSunColor,uTltFogColor:O.uFogColor,uTltSunFogColor:O.uSunFogColor,uTltMistColor:O.uMistColor,uTltMistHeight:O.uMistHeight,uTltMistDensity:O.uMistDensity,uTltAerialDensity:O.uAerialDensity,uColorChannel:{value:i},uBaseColor:{value:new V(a.color??"#c82b24")},uRimColor:{value:new V(a.rimColor??"#ffd584")},uShellOffset:{value:o},uLayerT:{value:t},uDensity:{value:a.density??1.25},uOpacity:{value:Math.min(.68,a.opacity??.56)},uWindAmp:{value:Math.min(.004,a.windAmplitude??.0025)}},vertexShader:`
      uniform float uTime;
      uniform float uWindStrength;
      uniform float uMicrofiberIntensity;
      uniform float uShellOffset;
      uniform float uLayerT;
      uniform float uWindAmp;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      void main() {
        vLocalPos = position;

        // Safe normalized normal extrusion (guards against zero normals on degenerate edges)
        float nLen = length(normal);
        vec3 n = nLen > 0.0001 ? (normal / nLen) : vec3(0.0, 1.0, 0.0);
        float densityScale = clamp(uMicrofiberIntensity, 0.4, 1.2);
        vec3 displaced = position + n * (uShellOffset * densityScale);

        vec4 worldPos = vec4(displaced, 1.0);
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
          nMat = nMat * mat3(instanceMatrix);
        #endif
        worldPos = modelMatrix * worldPos;

        float tipFlex = uLayerT * uLayerT;
        float sway = sin(worldPos.x * 6.0 + worldPos.z * 5.0 + uTime * 2.2) * uWindAmp * uWindStrength * tipFlex;
        worldPos.x += sway;
        worldPos.z += sway * 0.6;

        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(nMat * n);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uTltMistColor;
      uniform float uTltMistHeight;
      uniform float uTltMistDensity;
      uniform float uTltAerialDensity;
      uniform float uColorChannel;
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform float uLayerT;
      uniform float uDensity;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      ${xo}

      float hash31(vec3 p) {
        p = fract(p * vec3(443.8975, 397.2973, 491.1871));
        p += dot(p.zxy, p.yxz + 19.19);
        return fract(p.x * p.y * p.z);
      }

      float noise3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        return mix(
          mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
          mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
          u.z
        );
      }

      void main() {
        float camDist = length(cameraPosition - vWorldPos);
        float distFade = smoothstep(55.0, 7.0, camDist);
        if (distFade < 0.02) discard;

        // Strictly silhouette-hugging delicate velvet rim (never blurs the crochet face!)
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = abs(dot(N, V));
        float silhouette = pow(1.0 - ndv, 2.2);
        if (silhouette < 0.06) discard;

        // High-frequency fine wool-hair wisp texture (silky strands, never coarse blobs!)
        vec3 p = vLocalPos * (52.0 * uDensity);
        vec3 curl = vec3(
          noise3D(p * 0.25 + vec3(1.7, 0.0, 3.1)) - 0.5,
          noise3D(p * 0.25 + vec3(4.2, 2.9, 0.4)) - 0.5,
          noise3D(p * 0.25 + vec3(0.5, 5.1, 2.3)) - 0.5
        ) * (uLayerT * 1.4);
        float strandA = noise3D(p + curl);
        float strandB = noise3D(p * 2.1 - curl * 0.6 + vec3(7.1, 3.3, 9.4));
        float hairField = strandA * 0.6 + strandB * 0.4;

        float threshold = mix(0.42, 0.68, uLayerT);
        float hairMask = smoothstep(threshold, threshold + 0.22, hairField);
        if (hairMask < 0.02) discard;

        float sunBack = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 1.8);
        float sunDirect = clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0);

        float waveMask = 1.0;
        if (uColorChannel >= -0.5) {
          int ch = int(clamp(floor(uColorChannel + 0.5), 0.0, 3.0));
          vec3 origin = uColorOrigins[0];
          float radius = uColorRadii[0];
          if (ch == 1) { origin = uColorOrigins[1]; radius = uColorRadii[1]; }
          else if (ch == 2) { origin = uColorOrigins[2]; radius = uColorRadii[2]; }
          else if (ch == 3) { origin = uColorOrigins[3]; radius = uColorRadii[3]; }
          vec3 d = vWorldPos - origin;
          float dist = length(vec3(d.x, d.y * 0.42, d.z));
          waveMask = radius > 0.05 ? (1.0 - smoothstep(radius - 3.0, radius + 2.5, dist)) : 0.0;
        } else if (uColorChannel < -1.5) {
          waveMask = 0.0;
          for (int i = 0; i < 4; i++) {
            float radius = uColorRadii[i];
            if (radius > 0.05) {
              vec3 d = vWorldPos - uColorOrigins[i];
              float dist = length(vec3(d.x, d.y * 0.42, d.z));
              waveMask = max(waveMask, 1.0 - smoothstep(radius - 3.2, radius + 2.5, dist));
            }
          }
        }

        vec3 frostHair = vec3(0.45, 0.52, 0.62);
        vec3 dyedBase = mix(frostHair, uBaseColor, waveMask);
        vec3 baseLit = dyedBase * (0.45 + 0.55 * sunDirect);
        vec3 backlitGold = mix(uRimColor, uSunColor * 1.45, 0.60) * (0.55 + 1.15 * sunBack);
        vec3 finalCol = mix(baseLit, backlitGold, clamp(0.45 + 0.55 * silhouette * (0.5 + 0.5 * uLayerT), 0.0, 0.95));

        finalCol = tltApplyAtmosphericFog(
          finalCol,
          vWorldPos,
          cameraPosition,
          uSunDir,
          uTltFogColor,
          uTltSunFogColor,
          uTltMistColor,
          uTltMistHeight,
          uTltMistDensity,
          uTltAerialDensity,
          uTime
        );

        float layerAlpha = mix(0.85, 0.34, uLayerT);
        float alpha = hairMask * smoothstep(0.06, 0.65, silhouette) * layerAlpha * distFade * uOpacity * clamp(uMicrofiberIntensity, 0.35, 1.2);
        if (alpha < 0.015) discard;

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:Ai})}function Lt(a,t={}){const e=Math.max(2,Math.min(5,Math.round(t.layers??4))),s=Math.min(.02,Math.max(.004,t.length??.016)),o=[];for(let i=1;i<=e;i++){const n=i/e,r=jn({...t,length:s,layerT:n,shellOffset:s*Math.pow(n,1.05)}),l=new A(a.geometry,r);l.name=`${a.name||"WoolMesh"}_FuzzShell_${i}`,l.castShadow=!1,l.receiveShadow=!1,l.renderOrder=2+i,l.frustumCulled=a.frustumCulled,l.raycast=()=>{},a.add(l),o.push(l)}return o}function Ho(a,t,e,s){O.uTime.value+=a;const o=O.uColorOrigins.value;o[0].copy(t.origins.red),o[1].copy(t.origins.green),o[2].copy(t.origins.blue),o[3].copy(t.origins.yellow);const i=O.uColorRadii.value;i[0]=t.radii.red,i[1]=t.radii.green,i[2]=t.radii.blue,i[3]=t.radii.yellow,e!==void 0&&(O.uMicrofiberIntensity.value=e),s&&O.uPlayerPos.value.copy(s)}function ms(a){O.uPlayerPos.value.copy(a)}const rt={uSunDir:O.uSunDir,uSunColor:O.uSunColor,uFogColor:O.uFogColor,uSunFogColor:O.uSunFogColor,uMistColor:O.uMistColor,uMistHeight:O.uMistHeight,uMistDensity:O.uMistDensity,uAerialDensity:O.uAerialDensity,uFogDensity:{value:.0018}};function Oo(a){if(!a){rt.uFogDensity.value=0;return}rt.uFogDensity.value=a.density}function Yo(a,t){rt.uSunDir.value.copy(a).normalize(),t&&rt.uSunColor.value.copy(t)}const Ae=`
float tltHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tltNoise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(tltHash21(i), tltHash21(i + vec2(1.0, 0.0)), u.x),
    mix(tltHash21(i + vec2(0.0, 1.0)), tltHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float tltFbm2D(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * tltNoise2D(p);
    p = rot * p * 2.04 + vec2(13.1, 7.7);
    a *= 0.5;
  }
  return v;
}

vec2 evalColorWave(vec3 worldPos, float channel, float time, vec3 origins[4], float radii[4]) {
  float edgeNoise = (tltNoise2D(worldPos.xz * 0.20 + vec2(time * 0.14, -time * 0.11)) - 0.5) * 3.4;
  float mask = 1.0;
  float ring = 0.0;

  if (channel >= -0.5) {
    int ch = int(clamp(floor(channel + 0.5), 0.0, 3.0));
    vec3 origin = origins[0];
    float radius = radii[0];
    if (ch == 1) { origin = origins[1]; radius = radii[1]; }
    else if (ch == 2) { origin = origins[2]; radius = radii[2]; }
    else if (ch == 3) { origin = origins[3]; radius = radii[3]; }

    vec3 d = worldPos - origin;
    float dist = length(vec3(d.x, d.y * 0.42, d.z)) + edgeNoise;
    if (radius <= 0.05) {
      mask = 0.0;
    } else {
      mask = 1.0 - smoothstep(radius - 3.2, radius + 2.4, dist);
      float ringFade = smoothstep(0.5, 4.0, radius) * (1.0 - smoothstep(228.0, 256.0, radius));
      float rBand = 1.0 - smoothstep(0.0, 4.5, abs(dist - radius));
      ring = rBand * rBand * ringFade;
    }
  } else if (channel < -1.5) {
    mask = 0.0;
    for (int i = 0; i < 4; i++) {
      float radius = radii[i];
      if (radius > 0.05) {
        vec3 d = worldPos - origins[i];
        float dist = length(vec3(d.x, d.y * 0.42, d.z)) + edgeNoise;
        float m = 1.0 - smoothstep(radius - 3.5, radius + 2.5, dist);
        mask = max(mask, m);
        float ringFade = smoothstep(0.5, 4.0, radius) * (1.0 - smoothstep(228.0, 256.0, radius));
        float rBand = 1.0 - smoothstep(0.0, 4.5, abs(dist - radius));
        ring = max(ring, rBand * rBand * ringFade);
      }
    }
  }
  return vec2(mask, ring);
}

${xo}
`;function zi(a={}){return new Bt({uniforms:{uTime:O.uTime,uColorRadii:O.uColorRadii,uSunDir:rt.uSunDir,uSunColor:rt.uSunColor,uZenithColor:{value:new V(a.zenithColor??"#2e4f82")},uMidSkyColor:{value:new V(a.midSkyColor??"#d4877e")},uHorizonColor:{value:new V(a.horizonColor??"#ffbe70")},uSunGlowColor:{value:new V(a.sunGlowColor??"#fff4cc")}},vertexShader:`
      varying vec3 vWorldDir;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uColorRadii[4];
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uZenithColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunGlowColor;

      varying vec3 vWorldDir;

      ${Ae}

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunD = normalize(uSunDir);
        float elev = clamp(dir.y, -0.2, 1.0);
        float sunDot = clamp(dot(dir, sunD), 0.0, 1.0);

        // Rich atmospheric sunset right from the start; deepens & warms gently as world restores
        float restore = clamp(
          (uColorRadii[0] + uColorRadii[1] + uColorRadii[2] + uColorRadii[3]) / 720.0,
          0.0,
          1.0
        );

        // Away from sun = cool blue-periwinkle dusk; toward sun = rose-peach -> radiant apricot-gold!
        vec3 coolHorizon = vec3(0.46, 0.56, 0.72);
        vec3 warmHorizon = mix(uHorizonColor * 0.94, uHorizonColor * 1.08, restore);
        vec3 horizon = mix(coolHorizon, warmHorizon, smoothstep(-0.15, 0.85, dot(dir, sunD)));

        vec3 coolMid = vec3(0.32, 0.44, 0.68);
        vec3 warmMid = mix(uMidSkyColor * 0.92, uMidSkyColor * 1.08, restore);
        vec3 midSky = mix(coolMid, warmMid, pow(sunDot, 1.35));

        vec3 zenith = mix(uZenithColor * 0.90, uZenithColor * 1.08, restore);

        vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.22, max(elev, 0.0)));
        sky = mix(sky, zenith, smoothstep(0.18, 0.68, max(elev, 0.0)));

        // Below horizon blends softly into misty lavender-peach haze
        vec3 lowerMist = mix(vec3(0.45, 0.53, 0.66), warmHorizon * 0.78, pow(sunDot, 2.0));
        sky = mix(lowerMist, sky, smoothstep(-0.14, 0.04, elev));

        // Layered Mie sun glow + crisp golden sun disc (gentle, never giant blinding white blob!)
        float sunHalo = pow(sunDot, 6.0);
        float sunTight = pow(sunDot, 42.0);
        float sunDisc = smoothstep(0.9980, 0.9994, sunDot);
        sky += warmHorizon * sunHalo * 0.36;
        sky += uSunColor * sunTight * 0.58;
        sky = mix(sky, uSunGlowColor * 1.75, sunDisc);

        // Soft crepuscular golden light rays fanning behind the Great Tree
        float rayAngle = atan(dir.y - sunD.y, dir.x - sunD.x);
        float rays = pow(0.5 + 0.5 * sin(rayAngle * 13.0 + uTime * 0.05), 3.0)
          * pow(sunDot, 4.5) * smoothstep(-0.04, 0.10, elev) * (1.0 - smoothstep(0.26, 0.56, elev));
        sky += uSunGlowColor * rays * 0.14;

        // Multi-layered painterly sunset wool-cloud banks across the entire sky!
        if (elev > 0.015) {
          float drift = uTime * 0.010;
          // Layer A: High wispy backlit cirrus streaks
          vec2 uvHigh = dir.xz / (elev + 0.28);
          float h1 = tltFbm2D(uvHigh * vec2(0.42, 0.85) + vec2(drift * 0.7, drift * 0.2));
          float h2 = tltFbm2D(uvHigh * vec2(1.15, 1.75) - vec2(drift * 0.4, -drift * 0.15));
          float highMask = smoothstep(0.44, 0.78, h1 * 0.68 + h2 * 0.32)
            * smoothstep(0.04, 0.20, elev) * (1.0 - smoothstep(0.66, 0.96, elev));

          vec3 highCol = mix(vec3(0.68, 0.52, 0.62), vec3(1.05, 0.78, 0.52), smoothstep(0.2, 0.85, sunDot));
          sky = mix(sky, highCol, highMask * 0.48);

          // Layer B: Billowing sculpted sunset cumulus banks with glowing golden rims & rose-slate bellies
          vec2 uvLow = dir.xz / (elev + 0.16);
          float c1 = tltFbm2D(uvLow * vec2(0.55, 0.68) + vec2(drift, drift * 0.35));
          float c2 = tltFbm2D(uvLow * vec2(1.45, 1.55) - vec2(drift * 0.55, -drift * 0.22));
          // Directional offset sample toward sun for fake 3D self-shadowed cloud lighting!
          vec2 sunStep = normalize(sunD.xz + vec2(0.001)) * 0.14;
          float cSun = tltFbm2D((uvLow + sunStep) * vec2(0.55, 0.68) + vec2(drift, drift * 0.35));

          float cloudRaw = c1 * 0.72 + c2 * 0.28;
          float cloudAlpha = smoothstep(0.47, 0.72, cloudRaw)
            * smoothstep(0.02, 0.13, elev) * (1.0 - smoothstep(0.52, 0.86, elev));

          // Bright gold edge where cloud thins toward the sun, warm dusty plum/slate in dense belly
          float sunEdge = clamp((cloudRaw - cSun) * 2.4 + 0.5, 0.0, 1.0);
          float silverLining = pow(1.0 - smoothstep(0.46, 0.74, cloudRaw), 1.6) * pow(sunDot, 2.2);
          vec3 belly = mix(vec3(0.32, 0.36, 0.50), vec3(0.66, 0.38, 0.38), pow(sunDot, 1.5));
          vec3 litTop = mix(vec3(0.92, 0.66, 0.54), uSunGlowColor * 1.25, pow(sunDot, 2.4));
          vec3 cloudCol = mix(belly, litTop, smoothstep(0.28, 0.82, sunEdge * 0.65 + c2 * 0.35 + sunHalo * 0.35));
          cloudCol += uSunGlowColor * silverLining * 0.75;

          sky = mix(sky, cloudCol, cloudAlpha * 0.82);
        }

        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,side:wo,depthWrite:!1,fog:!1})}function Xo(a,t={}){const e=qe(t.colorChannel??"multi");return new Bt({uniforms:{uTime:O.uTime,uColorOrigins:O.uColorOrigins,uColorRadii:O.uColorRadii,uWindStrength:O.uWindStrength,uMicrofiberIntensity:O.uMicrofiberIntensity,uSunDir:rt.uSunDir,uSunColor:rt.uSunColor,uTltFogColor:rt.uFogColor,uTltSunFogColor:rt.uSunFogColor,uTltMistColor:rt.uMistColor,uTltMistHeight:rt.uMistHeight,uTltMistDensity:rt.uMistDensity,uTltAerialDensity:rt.uAerialDensity,uColorChannel:{value:e},uBaseColor:{value:new V(t.color??"#ffffff")},uSubsurfaceColor:{value:new V(t.subsurfaceColor??"#ffb845")},uWindAmp:{value:t.windAmplitude??.14},uAlphaCutoff:{value:t.alphaCutoff??.36},uSubsurfaceStrength:{value:t.subsurfaceStrength??.9},uUnrestoredWarmth:{value:t.unrestoredWarmth??.32}},vertexShader:`
      uniform float uTime;
      uniform float uWindStrength;
      uniform float uWindAmp;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstColor;
      varying float vLocalSeed;

      void main() {
        vUv = uv;

        #ifdef USE_INSTANCING_COLOR
          vInstColor = instanceColor;
        #else
          vInstColor = vec3(1.0);
        #endif

        vec4 worldPos = vec4(position, 1.0);
        mat3 nMat = mat3(modelMatrix);
        vec3 instOrigin = vec3(0.0);

        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
          nMat = nMat * mat3(instanceMatrix);
          instOrigin = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #else
          instOrigin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #endif
        worldPos = modelMatrix * worldPos;

        float seed = fract(sin(dot(instOrigin, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vLocalSeed = seed;

        // Soft breezy wool-foliage flutter around each cluster's attachment point
        float phase = instOrigin.x * 0.22 + instOrigin.z * 0.18 + uTime * (1.35 + seed * 0.5);
        float edgeFlex = length(uv - 0.5) * 2.0;
        worldPos.x += sin(phase) * uWindAmp * uWindStrength * edgeFlex;
        worldPos.y += cos(phase * 1.3 + seed * 6.28) * uWindAmp * 0.55 * uWindStrength * edgeFlex;
        worldPos.z += cos(phase * 0.85) * uWindAmp * 0.7 * uWindStrength * edgeFlex;

        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(nMat * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uTltMistColor;
      uniform float uTltMistHeight;
      uniform float uTltMistDensity;
      uniform float uTltAerialDensity;
      uniform float uColorChannel;
      uniform vec3 uBaseColor;
      uniform vec3 uSubsurfaceColor;
      uniform float uAlphaCutoff;
      uniform float uSubsurfaceStrength;
      uniform float uUnrestoredWarmth;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstColor;
      varying float vLocalSeed;

      ${Ae}

      void main() {
        // Organic scalloped lacy knitted leaf-cluster mask (5-7 clustered wool leaves, soft lacy gaps!)
        vec2 c = vUv * 2.0 - 1.0;
        float r = length(c);
        float angle = atan(c.y, c.x) + vLocalSeed * 6.2831;
        float petals = 0.78 + 0.18 * sin(angle * 5.0 + vLocalSeed * 4.0) + 0.10 * cos(angle * 8.0 - 1.2);
        float laceNoise = tltNoise2D(vUv * 8.5 + vec2(vLocalSeed * 17.3, vLocalSeed * 9.1));
        float shape = (petals - r) + (laceNoise - 0.48) * 0.28;
        // Tactile knitted-stitch herringbone micro-pattern across every foliage cluster (zero flat paper look!)
        float stitchV = sin(vUv.x * 38.0 + abs(vUv.y - 0.5) * 18.0);
        float stitchRow = sin(vUv.y * 42.0 + vLocalSeed * 6.28);
        float stitchMicro = stitchV * 0.55 + stitchRow * 0.45;
        float stitchGrid = sin(vUv.x * 34.0 + vUv.y * 12.0) * sin(vUv.y * 34.0 - vUv.x * 10.0);
        float alpha = smoothstep(-0.08, 0.16, shape + stitchGrid * 0.045);

        if (alpha < uAlphaCutoff) discard;

        // Distinct knitted yarn loop relief + center-to-tip & bottom-to-top AO shading!
        float radialAO = mix(0.62, 1.12, smoothstep(0.08, 0.88, r));
        float yarnPly = (0.78 + 0.22 * (0.5 + 0.5 * stitchMicro) + (laceNoise - 0.5) * 0.18) * radialAO;

        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = max(wave.x, uUnrestoredWarmth);
        float waveRing = wave.y;

        vec3 trueCol = uBaseColor * vInstColor * yarnPly;
        float luma = dot(trueCol, vec3(0.2126, 0.7152, 0.0722));
        // Deep moody twilight-spruce frosted wool (richer contrast, never washed-out pastel mint!)
        vec3 frostedCol = mix(vec3(0.045, 0.075, 0.115), vec3(0.30, 0.37, 0.44), clamp(pow(luma, 0.65) * 1.05, 0.0, 1.0));
        vec3 albedo = mix(frostedCol, trueCol, waveMask);

        // Two-sided painterly wool foliage lighting with strong crown-bottom-to-tip AO contrast!
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        float ndl = dot(N, L) * 0.52 + 0.48;
        float upLight = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float crownAO = mix(0.46, 1.08, smoothstep(0.05, 0.92, upLight * 0.72 + vUv.y * 0.28));
        vec3 coolShadow = mix(vec3(0.08, 0.13, 0.20), vec3(0.24, 0.30, 0.38), upLight);

        // Radiant golden sunset subsurface translucency glowing through lacy outer edges!
        float edgeThin = smoothstep(0.75, 0.15, shape);
        float backSun = pow(clamp(dot(-V, L) * 0.5 + 0.5, 0.0, 1.0), 2.1);
        float sssMask = (0.28 + 0.72 * edgeThin) * (0.28 + 0.72 * backSun);
        vec3 sssTint = mix(uSunColor * 0.85, uSubsurfaceColor * 1.25, waveMask);
        vec3 sssGlow = sssTint * albedo * 1.28 * sssMask * uSubsurfaceStrength;

        // Delicate backlit wool rim glow
        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.6);
        vec3 woolRim = mix(uSunColor * 0.65, uSubsurfaceColor * 1.2, waveMask) * rim * backSun * 0.28 * uMicrofiberIntensity;

        vec3 lit = albedo * crownAO * (coolShadow + 0.92 * ndl * uSunColor) + sssGlow + woolRim;

        if (waveRing > 0.001) {
          lit += vec3(1.0, 0.82, 0.38) * waveRing * 1.35;
        }

        lit = tltApplyAtmosphericFog(
          lit,
          vWorldPos,
          cameraPosition,
          uSunDir,
          uTltFogColor,
          uTltSunFogColor,
          uTltMistColor,
          uTltMistHeight,
          uTltMistDensity,
          uTltAerialDensity,
          uTime
        );

        gl_FragColor = vec4(lit, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,side:de})}function Qn(a={}){return new Bt({uniforms:{uTime:O.uTime,uSunDir:rt.uSunDir,uSunColor:rt.uSunColor,uTltFogColor:rt.uFogColor,uTltSunFogColor:rt.uSunFogColor,uColor:{value:new V(a.color??"#f7e4cd")},uShadowColor:{value:new V(a.shadowColor??"#8da1be")},uOpacity:{value:a.opacity??.44},uSpeed:{value:a.speed??.16}},vertexShader:`
      uniform float uTime;
      uniform float uSpeed;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        worldPos.y += sin(worldPos.x * 0.07 + uTime * uSpeed * 2.0) * 0.38;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uColor;
      uniform vec3 uShadowColor;
      uniform float uOpacity;
      uniform float uSpeed;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      ${Ae}

      void main() {
        vec2 p1 = vWorldPos.xz * 0.044 + vec2(uTime * uSpeed * 0.14, uTime * uSpeed * 0.05);
        vec2 p2 = vWorldPos.xz * 0.092 - vec2(uTime * uSpeed * 0.09, -uTime * uSpeed * 0.06);
        float n1 = tltFbm2D(p1);
        float n2 = tltFbm2D(p2);
        float wisp = smoothstep(0.26, 0.78, n1 * 0.62 + n2 * 0.38);

        vec2 c = vUv * 2.0 - 1.0;
        float edgeFade = 1.0 - smoothstep(0.20, 1.0, length(c));

        float camDist = length(cameraPosition - vWorldPos);
        float nearFade = smoothstep(4.0, 16.0, camDist);

        vec3 V = normalize(cameraPosition - vWorldPos);
        float sunForward = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.2);
        vec3 col = mix(uShadowColor, uColor, smoothstep(0.30, 0.80, n2 + sunForward * 0.42));
        col += uSunColor * sunForward * 0.30;

        float alpha = wisp * edgeFade * nearFade * uOpacity;
        if (alpha < 0.01) discard;

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:de})}function Jn(a,t={}){const e=qe(t.colorChannel??"green");return new Bt({uniforms:{uTime:O.uTime,uColorOrigins:O.uColorOrigins,uColorRadii:O.uColorRadii,uWindStrength:O.uWindStrength,uMicrofiberIntensity:O.uMicrofiberIntensity,uPlayerPos:O.uPlayerPos,uSunDir:rt.uSunDir,uSunColor:rt.uSunColor,uTltFogColor:rt.uFogColor,uTltSunFogColor:rt.uSunFogColor,uTltMistColor:rt.uMistColor,uTltMistHeight:rt.uMistHeight,uTltMistDensity:rt.uMistDensity,uTltAerialDensity:rt.uAerialDensity,uColorChannel:{value:e},uBaseColor:{value:new V(t.baseColor??"#1b3419")},uTipColor:{value:new V(t.tipColor??"#8b993a")},uIvoryBase:{value:new V(t.ivoryBaseColor??"#344452")},uIvoryTip:{value:new V(t.ivoryTipColor??"#8c9aa6")},uSwayAmp:{value:t.swayAmplitude??.14},uPushRadius:{value:t.playerPushRadius??1.85}},vertexShader:`
      uniform float uTime;
      uniform float uWindStrength;
      uniform vec3 uPlayerPos;
      uniform float uSwayAmp;
      uniform float uPushRadius;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstTint;
      varying float vTipMask;

      void main() {
        vUv = uv;
        vTipMask = clamp(uv.y, 0.0, 1.0);

        #ifdef USE_INSTANCING_COLOR
          vInstTint = instanceColor;
        #else
          vInstTint = vec3(1.0);
        #endif

        vec4 baseWorld = vec4(0.0, 0.0, 0.0, 1.0);
        #ifdef USE_INSTANCING
          baseWorld = modelMatrix * instanceMatrix * baseWorld;
        #else
          baseWorld = modelMatrix * baseWorld;
        #endif

        vec3 pos = position;
        float bendFactor = vTipMask * vTipMask;

        // Rolling natural breeze ripples across the mossy hills
        float gustPhase = baseWorld.x * 0.11 + baseWorld.z * 0.08 + uTime * 1.4;
        float gust = sin(gustPhase) * 0.65 + cos(baseWorld.z * 0.16 - uTime * 1.05) * 0.35;
        float flutter = sin(baseWorld.x * 0.75 + baseWorld.z * 0.65 + uTime * 3.2) * 0.15;
        float windDisp = (gust + flutter) * uSwayAmp * uWindStrength * bendFactor;

        vec4 worldPos = vec4(pos, 1.0);
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
        #endif
        worldPos = modelMatrix * worldPos;

        worldPos.x += windDisp;
        worldPos.z += windDisp * 0.55;
        worldPos.y -= abs(windDisp) * 0.18;

        // Gentle player parting as Stitch walks through moss/grass carpet
        vec2 toBlade = worldPos.xz - uPlayerPos.xz;
        float distP = length(toBlade);
        float heightDiff = abs(baseWorld.y - uPlayerPos.y);
        if (distP < uPushRadius && heightDiff < 2.2) {
          float push = (1.0 - smoothstep(0.15, uPushRadius, distP)) * bendFactor;
          vec2 pushDir = distP > 0.001 ? toBlade / distP : vec2(1.0, 0.0);
          worldPos.xz += pushDir * push * 0.40;
          worldPos.y -= push * 0.20;
        }

        vWorldPos = worldPos.xyz;

        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          nMat = nMat * mat3(instanceMatrix);
        #endif
        vWorldNormal = normalize(nMat * normal);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uTltMistColor;
      uniform float uTltMistHeight;
      uniform float uTltMistDensity;
      uniform float uTltAerialDensity;
      uniform float uColorChannel;
      uniform vec3 uBaseColor;
      uniform vec3 uTipColor;
      uniform vec3 uIvoryBase;
      uniform vec3 uIvoryTip;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstTint;
      varying float vTipMask;

      ${Ae}

      void main() {
        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = wave.x;
        float waveRing = wave.y;

        // Subtle spun-wool blade texture
        float plyTwist = 0.88 + 0.12 * sin(vUv.y * 28.0 + vUv.x * 8.0);
        float strandEdge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);

        // Cool frosted sage-silver when unrestored -> earthy olive moss to warm sunlit gold-green tips!
        vec3 frostCol = mix(uIvoryBase, uIvoryTip, pow(vTipMask, 0.78));
        vec3 midOlive = mix(uBaseColor, vec3(0.09, 0.20, 0.045), 0.55);
        vec3 lushBase = mix(uBaseColor, midOlive, smoothstep(0.0, 0.55, vTipMask));
        vec3 lushCol = mix(lushBase, uTipColor, smoothstep(0.40, 1.0, vTipMask)) * mix(vec3(1.0), vInstTint, 0.45);
        vec3 albedo = mix(frostCol, lushCol, waveMask) * plyTwist;

        // Soft AO near roots, cool blue-slate ambient, warm golden sunset tips!
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, uSunDir) * 0.45 + 0.55;
        float rootAO = 0.42 + 0.58 * pow(vTipMask, 0.75);
        vec3 coolAmbient = mix(vec3(0.14, 0.20, 0.28), vec3(0.36, 0.40, 0.44), vTipMask);

        // Gentle warm golden sunset translucency through grass tips (controlled so cliff edges never blow out white!)
        float backLight = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 3.0);
        vec3 translucency = mix(vec3(0.30, 0.32, 0.30), vec3(0.42, 0.44, 0.14), waveMask)
          * uSunColor * backLight * pow(vTipMask, 1.6) * 0.38;

        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8);
        vec3 fuzzHalo = mix(vec3(0.32, 0.36, 0.38), uTipColor * 0.85 + uSunColor * 0.20, waveMask)
          * rim * (0.06 + 0.10 * vTipMask) * uMicrofiberIntensity;

        vec3 lit = albedo * rootAO * (coolAmbient + 0.76 * ndl * uSunColor) + translucency + fuzzHalo;
        lit *= (0.88 + 0.12 * strandEdge);

        if (waveRing > 0.001) {
          lit += vec3(0.45, 0.95, 0.42) * waveRing * 1.25;
        }

        lit = tltApplyAtmosphericFog(
          lit,
          vWorldPos,
          cameraPosition,
          uSunDir,
          uTltFogColor,
          uTltSunFogColor,
          uTltMistColor,
          uTltMistHeight,
          uTltMistDensity,
          uTltAerialDensity,
          uTime
        );

        gl_FragColor = vec4(lit, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,side:de})}function Ks(a,t={}){const e=qe(t.colorChannel??"blue");return new Bt({uniforms:{uTime:O.uTime,uColorOrigins:O.uColorOrigins,uColorRadii:O.uColorRadii,uMicrofiberIntensity:O.uMicrofiberIntensity,uSunDir:rt.uSunDir,uSunColor:rt.uSunColor,uTltFogColor:rt.uFogColor,uTltSunFogColor:rt.uSunFogColor,uTltMistColor:rt.uMistColor,uTltMistHeight:rt.uMistHeight,uTltMistDensity:rt.uMistDensity,uTltAerialDensity:rt.uAerialDensity,uColorChannel:{value:e},uFlowSpeed:{value:t.flowSpeed??(t.isWaterfall?1.8:.8)},uBraidCount:{value:t.braidCount??(t.isWaterfall,6)},uIsWaterfall:{value:t.isWaterfall?1:0},uOpacity:{value:t.opacity??.95}},vertexShader:`
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uColorChannel;
      uniform float uIsWaterfall;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);

        float blueRadius = uColorRadii[2];
        vec3 d = worldPos.xyz - uColorOrigins[2];
        float dist = length(vec3(d.x, d.y * 0.42, d.z));
        float flowActive = (uColorChannel < -0.5)
          ? 1.0
          : (blueRadius > 0.05 ? (1.0 - smoothstep(blueRadius - 3.0, blueRadius + 2.5, dist)) : 0.0);

        float ripple = sin(uv.y * 14.0 - uTime * 3.4 + uv.x * 6.0) * 0.05 * (0.3 + 0.7 * flowActive);
        if (uIsWaterfall > 0.5) {
          worldPos.xyz += normalize(mat3(modelMatrix) * normal) * ripple * 1.4;
        } else {
          worldPos.y += ripple;
        }

        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uTltMistColor;
      uniform float uTltMistHeight;
      uniform float uTltMistDensity;
      uniform float uTltAerialDensity;
      uniform float uColorChannel;
      uniform float uFlowSpeed;
      uniform float uBraidCount;
      uniform float uIsWaterfall;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${Ae}

      void main() {
        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = wave.x;
        float waveRing = wave.y;

        float flowActive = smoothstep(0.05, 0.9, waveMask);
        float flowOffset = uTime * uFlowSpeed * flowActive;

        vec2 ribbonCoord = uIsWaterfall > 0.5
          ? vec2(vUv.x * (uBraidCount * 2.1), vUv.y * 10.5 - flowOffset * 1.85)
          : vec2(
              vUv.x * (uBraidCount * 2.2) + sin(vWorldPos.z * 0.15 + vWorldPos.x * 0.11) * 0.32,
              vUv.y * 12.0 - flowOffset * 1.5
            );

        float meander = sin(ribbonCoord.y * 0.42 + vWorldPos.x * 0.12) * 0.16;
        float bx = fract(ribbonCoord.x + meander);
        float by = ribbonCoord.y;

        float bestH = 0.08;
        float bestStrand = 0.0;
        float bestPly = 0.0;
        float bestSlope = 0.0;

        for (int s = 0; s < 3; s++) {
          float fs = float(s);
          float phase = by * 2.9 + fs * 2.0943951;
          float center = 0.5 + sin(phase) * 0.25;
          float zOrder = cos(phase);
          float dx = bx - center;
          float dist = abs(dx);
          float width = 0.165;
          if (dist < width) {
            float normD = dist / width;
            float profile = sqrt(max(0.0, 1.0 - normD * normD));
            float plyAngle = by * 36.0 + dx * 28.0 * (fs == 1.0 ? -1.0 : 1.0);
            float ply = sin(plyAngle) * 0.14;
            float microFibers = sin(by * 82.0 - dx * 48.0) * 0.045;
            float h = profile * (0.52 + 0.34 * zOrder) + (ply + microFibers) * profile;
            if (h > bestH) {
              bestH = h;
              bestStrand = fs;
              bestPly = ply + microFibers;
              bestSlope = dx / width;
            }
          }
        }

        float worldRipple = sin(vWorldPos.x * 2.4 + vWorldPos.z * 2.0 - flowOffset * 3.2) * 0.04;

        // Luminous frosted glacier-blue yarn when frozen -> vibrant azure/turquoise silk yarn when flowing
        vec3 frozenDeep = vec3(0.24, 0.34, 0.46);
        vec3 frozenMid  = vec3(0.42, 0.54, 0.66);
        vec3 frozenFoam = vec3(0.72, 0.80, 0.88);

        vec3 azureIndigo   = vec3(0.015, 0.10, 0.30);
        vec3 azureCerulean = vec3(0.035, 0.28, 0.52);
        vec3 azureTeal     = vec3(0.10, 0.56, 0.72);

        vec3 strandFrozen = bestStrand < 0.5 ? frozenDeep : (bestStrand < 1.5 ? frozenMid : frozenFoam);
        vec3 strandAlive  = bestStrand < 0.5 ? azureIndigo : (bestStrand < 1.5 ? azureCerulean : azureTeal);

        float bankDist = min(vUv.x, 1.0 - vUv.x);
        float edgeStitch = (1.0 - smoothstep(0.02, 0.15, bankDist))
          * (0.55 + 0.45 * sin(by * 14.0)) * (0.55 + 0.45 * waveMask);
        float foamNoise = tltNoise2D(vec2(ribbonCoord.x * 2.4, by * 1.9));
        float plungeFoam = uIsWaterfall * smoothstep(1.2, 2.2, vUv.y) * (0.7 + 0.3 * foamNoise);
        float crestFoam = smoothstep(0.60, 0.86, foamNoise + uIsWaterfall * 0.28) * (0.45 + 0.55 * waveMask);
        float totalFoam = clamp(edgeStitch * 0.85 + crestFoam * 0.75 + plungeFoam * 0.92, 0.0, 1.0);

        strandAlive = mix(strandAlive, vec3(0.84, 0.93, 0.98), totalFoam * 0.84);
        strandFrozen = mix(strandFrozen, vec3(0.78, 0.86, 0.94), clamp(edgeStitch * 0.65 + plungeFoam * 0.75 + uIsWaterfall * 0.25, 0.0, 1.0));

        vec3 yarnCol = mix(strandFrozen, strandAlive, waveMask);
        float ao = 0.42 + 0.66 * clamp(bestH + worldRipple, 0.0, 1.0);
        yarnCol *= ao * (0.94 + bestPly * 0.6);

        vec3 N = normalize(vWorldNormal + vec3(bestSlope * 0.35, 0.0, bestPly * 0.4));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, uSunDir) * 0.48 + 0.52;
        vec3 H = normalize(uSunDir + V);
        float silkSheen = pow(max(dot(N, H), 0.0), 26.0) * (0.35 + 0.65 * bestH) * (0.35 + 0.65 * waveMask);
        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8);

        vec3 lit = yarnCol * (vec3(0.28, 0.36, 0.48) + 0.78 * ndl * uSunColor)
          + uSunColor * silkSheen * 0.60
          + mix(vec3(0.55, 0.66, 0.78), vec3(0.28, 0.76, 0.96), waveMask) * rim * 0.24 * uMicrofiberIntensity;

        if (waveRing > 0.001) {
          lit += vec3(0.24, 0.82, 1.0) * waveRing * 1.45;
        }

        lit = tltApplyAtmosphericFog(
          lit,
          vWorldPos,
          cameraPosition,
          uSunDir,
          uTltFogColor,
          uTltSunFogColor,
          uTltMistColor,
          uTltMistHeight,
          uTltMistDensity * 0.75,
          uTltAerialDensity,
          uTime
        );

        float bankFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
        gl_FragColor = vec4(lit, uOpacity * mix(0.72, 1.0, bankFade));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,side:de})}function ta(a={}){return new Bt({uniforms:{uTime:O.uTime,uColorRadii:O.uColorRadii,uMicrofiberIntensity:O.uMicrofiberIntensity,uSunDir:rt.uSunDir,uSunColor:rt.uSunColor,uTltFogColor:rt.uFogColor,uTopColor:{value:new V(a.topColor??"#ffe4bd")},uBottomColor:{value:new V(a.bottomColor??"#7d7f9c")},uOpacity:{value:a.opacity??.78}},vertexShader:`
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      ${Ae}

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float n1 = tltNoise2D(vLocalPos.xz * 1.4 + vLocalPos.y * 1.1);
        float n2 = tltNoise2D(vLocalPos.xy * 3.8 - vLocalPos.z * 2.7);
        float feltMottle = 0.88 + 0.12 * (n1 * 0.6 + n2 * 0.4);

        float upMix = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float ndl = clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uBottomColor, uTopColor, smoothstep(0.15, 0.85, upMix * 0.65 + ndl * 0.35));
        col *= feltMottle;

        float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);
        float sunBack = 0.35 + 0.65 * pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.0);
        col += uSunColor * rim * sunBack * 0.55;

        gl_FragColor = vec4(col, uOpacity * smoothstep(0.05, 0.45, abs(dot(N, V))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1})}function ea(a={}){return new Bt({uniforms:{uTime:O.uTime,uCoreColor:{value:new V(a.coreColor??"#fff7d6")},uThreadColor:{value:new V(a.threadColor??"#f5aa42")}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vLocalDir;
      varying vec3 vWorldPos;

      void main() {
        vLocalDir = normalize(position);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uCoreColor;
      uniform vec3 uThreadColor;

      varying vec3 vNormal;
      varying vec3 vLocalDir;
      varying vec3 vWorldPos;

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(dot(normalize(vNormal), V), 0.0, 1.0);

        float t = uTime * 0.12;
        float bandA = sin(vLocalDir.y * 22.0 + vLocalDir.x * 9.0 + t);
        float bandB = sin(vLocalDir.x * 20.0 - vLocalDir.z * 11.0 - t * 0.8);
        float bandC = sin(vLocalDir.z * 24.0 + vLocalDir.y * 10.0 + t * 0.6);
        float yarnWrap = 0.5 + 0.5 * max(bandA, max(bandB, bandC));

        vec3 col = mix(uThreadColor, uCoreColor, 0.45 + 0.40 * yarnWrap + 0.25 * ndv) * 1.15;
        float corona = pow(1.0 - ndv, 2.0);
        col += vec3(1.2, 0.78, 0.26) * corona * 0.58;

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,fog:!1})}function Ei(a={}){return new Bt({uniforms:{uTime:O.uTime,uColor:{value:new V(a.color??"#ffd58c")},uOpacity:{value:a.opacity??.09}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float edgeFade = pow(abs(dot(N, V)), 1.9);
        float vertFade = smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float shafts = 0.72 + 0.28 * sin(vUv.x * 18.8495 + uTime * 0.22 + vUv.y * 2.0);
        float camFade = smoothstep(5.0, 20.0, length(cameraPosition - vWorldPos));

        float alpha = edgeFade * vertFade * shafts * camFade * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:Ye,side:de})}function sa(a={}){const t=qe(a.colorChannel??"multi");return new Bt({uniforms:{uTime:O.uTime,uColorOrigins:O.uColorOrigins,uColorRadii:O.uColorRadii,uWindStrength:O.uWindStrength,uMicrofiberIntensity:O.uMicrofiberIntensity,uColorChannel:{value:t},uSize:{value:a.size??22},uOpacity:{value:a.opacity??.62}},vertexShader:`
      uniform float uTime;
      uniform float uWindStrength;
      uniform float uMicrofiberIntensity;
      uniform float uSize;

      varying vec3 vWorldPos;
      varying float vSeed;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float seed = fract(sin(dot(position.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vSeed = seed;

        float t = uTime * (0.45 + seed * 0.45) + seed * 6.2831;
        worldPos.x += sin(t * 0.9) * 0.95 * uWindStrength;
        worldPos.y += cos(t * 0.7) * 0.55 + sin(t * 0.35) * 0.35;
        worldPos.z += cos(t * 0.8) * 0.95 * uWindStrength;

        vWorldPos = worldPos.xyz;
        vec4 mvPosition = viewMatrix * worldPos;
        float dist = max(1.0, -mvPosition.z);

        float scale = (0.65 + 0.7 * seed) * clamp(uMicrofiberIntensity, 0.55, 1.35);
        gl_PointSize = clamp((uSize * scale) / dist, 1.5, 20.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uColorChannel;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying float vSeed;

      ${Ae}

      void main() {
        vec2 centered = gl_PointCoord - 0.5;
        float r2 = dot(centered, centered);
        if (r2 > 0.25) discard;

        float angle = atan(centered.y, centered.x) + vSeed * 6.2831;
        float wisp = 0.82 + 0.18 * sin(angle * 3.0 + uTime * 0.8);
        float alpha = exp(-r2 * 18.0 / wisp) * uOpacity;

        float dist = length(cameraPosition - vWorldPos);
        alpha *= smoothstep(1.2, 5.0, dist) * smoothstep(95.0, 28.0, dist);

        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = wave.x;

        vec3 sunsetLint = vec3(0.95, 0.84, 0.70);
        vec3 warmMote = mix(vec3(1.08, 0.76, 0.26), vec3(0.68, 0.92, 0.40), step(0.66, vSeed));
        vec3 col = mix(sunsetLint, warmMote, 0.35 + waveMask * 0.65);

        float twinkle = 0.78 + 0.22 * sin(uTime * 2.2 + vSeed * 25.0);
        gl_FragColor = vec4(col, alpha * twinkle);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:Ye})}class oa{sunLight;fillLight;hemiLight;ambientLight;fog;skyDome;sunbeamGroup;sunDirection=new p(48,66,-210).normalize();shadowDistance=62;shadowOffset=new p;snappedTarget=new p;currentShadowMapSize=2048;paleFogColor=new V("#7a8ea8");warmFogColor=new V("#849bb8");paleSunFogColor=new V("#ebb88a");warmSunFogColor=new V("#f7bc78");paleSun=new V("#ffd9a3");warmSun=new V("#ffd294");paleSkyHemi=new V("#6b82b0");warmSkyHemi=new V("#7692c4");paleGroundHemi=new V("#26332c");warmGroundHemi=new V("#2f3d32");currentFogColor=new V("#7a8ea8");currentSunFogColor=new V("#ebb88a");currentMistHeight=9.5;currentWarmth=0;constructor(t){this.sunLight=new Eo("#ffd294",2.95),this.sunLight.position.copy(this.sunDirection).multiplyScalar(140),this.sunLight.castShadow=!0,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=300,this.sunLight.shadow.camera.left=-this.shadowDistance,this.sunLight.shadow.camera.right=this.shadowDistance,this.sunLight.shadow.camera.top=this.shadowDistance,this.sunLight.shadow.camera.bottom=-this.shadowDistance,this.sunLight.shadow.bias=-42e-5,this.sunLight.shadow.normalBias=.034,this.sunLight.shadow.radius=2.6,t.add(this.sunLight),t.add(this.sunLight.target),this.fillLight=new Eo("#b4c8e8",.44),this.fillLight.position.set(-38,48,68),this.fillLight.castShadow=!1,t.add(this.fillLight),this.hemiLight=new cn("#6b82b0","#26332c",.68),t.add(this.hemiLight),this.ambientLight=new hn("#7f94b5",.1),t.add(this.ambientLight),this.fog=new un(this.paleFogColor.getHex(),.0018),t.fog=null,t.background=this.paleFogColor.clone();const e=new ut(520,36,24),s=zi({zenithColor:"#36588c",midSkyColor:"#d48672",horizonColor:"#f7bc74",sunGlowColor:"#fff5ce"});this.skyDome=new A(e,s),this.skyDome.renderOrder=-20,this.skyDome.frustumCulled=!1,t.add(this.skyDome),this.sunbeamGroup=this.buildSunsetSunbeams(),t.add(this.sunbeamGroup)}buildSunsetSunbeams(){const t=new J;t.name="SunsetDiagonalSunbeams";const e=Ei({color:"#ffd996",opacity:.085}),s=[{pos:[26,44,-125],topR:7.5,botR:22,len:105,tiltX:.24,tiltZ:.34},{pos:[42,48,-142],topR:6,botR:19,len:112,tiltX:.22,tiltZ:.42},{pos:[8,40,-108],topR:6.5,botR:20,len:96,tiltX:.28,tiltZ:.26},{pos:[14,30,56],topR:5.5,botR:16.5,len:74,tiltX:.26,tiltZ:.32}],o=new p(0,1,0),i=new _e().setFromUnitVectors(o,this.sunDirection),n=new Fi,r=new _e;for(const l of s){const c=new dt(l.topR,l.botR,l.len,16,1,!0),h=new A(c,e);h.position.set(l.pos[0],l.pos[1],l.pos[2]),n.set(l.tiltX*.25,0,l.tiltZ*.25),r.setFromEuler(n),h.quaternion.copy(i).multiply(r),h.renderOrder=4,t.add(h)}return t}getSunDirection(){return this.sunDirection}getFogColor(){return this.currentFogColor}getSunFogColor(){return this.currentSunFogColor}getMistHeight(){return this.currentMistHeight}applyShadowQuality(t,e){if(t==="off"){this.sunLight.castShadow=!1;return}this.sunLight.castShadow=!0;const s=t==="low"?512:t==="medium"?1024:Math.max(1024,e);s!==this.currentShadowMapSize&&(this.currentShadowMapSize=s,this.sunLight.shadow.mapSize.set(s,s),this.sunLight.shadow.map&&(this.sunLight.shadow.map.dispose(),this.sunLight.shadow.map=null),this.sunLight.shadow.needsUpdate=!0),this.sunLight.shadow.radius=t==="low"?1.5:t==="medium"?2.2:2.8}setDrawDistance(t){const e=B.clamp(.62/Math.max(220,t),.0014,.0024);this.fog.density=e,this.skyDome.scale.setScalar(1)}update(t,e,s,o,i){const n=(o.unlocked.red?.2:0)+(o.unlocked.green?.27:0)+(o.unlocked.blue?.26:0)+(o.unlocked.yellow?.27:0),r=1-Math.exp(-t*1.4);this.currentWarmth=B.lerp(this.currentWarmth,n,r);const l=this.currentWarmth;this.currentFogColor.lerpColors(this.paleFogColor,this.warmFogColor,l),this.currentSunFogColor.lerpColors(this.paleSunFogColor,this.warmSunFogColor,l),this.fog.color.copy(this.currentFogColor),this.sunLight.color.lerpColors(this.paleSun,this.warmSun,l),this.sunLight.intensity=B.lerp(2.9,3.2,l),this.hemiLight.color.lerpColors(this.paleSkyHemi,this.warmSkyHemi,l),this.hemiLight.groundColor.lerpColors(this.paleGroundHemi,this.warmGroundHemi,l),this.hemiLight.intensity=B.lerp(.68,.78,l),this.skyDome.position.copy(s);const c=this.shadowDistance*2/Math.max(512,this.currentShadowMapSize);this.snappedTarget.set(Math.round(e.x/c)*c,Math.round(e.y/c)*c,Math.round(e.z/c)*c),this.sunLight.target.position.copy(this.snappedTarget),this.sunLight.target.updateMatrixWorld(),this.shadowOffset.copy(this.sunDirection).multiplyScalar(140),this.sunLight.position.copy(this.snappedTarget).add(this.shadowOffset)}getWarmth(){return this.currentWarmth}dispose(){this.skyDome.geometry.dispose(),this.skyDome.material.dispose();const t=new Set;this.sunbeamGroup.traverse(e=>{if(e instanceof A){e.geometry.dispose();const s=e.material;s&&!t.has(s)&&(t.add(s),s.dispose())}}),this.sunLight.shadow.map&&this.sunLight.shadow.map.dispose()}}const ia={uniforms:{tDiffuse:{value:null},uResolution:{value:new Ct(1280,720)},uVignetteStrength:{value:.24},uWarmth:{value:0},uDofStrength:{value:0},uDofFocusRadius:{value:.38},uDofFocusCenter:{value:new Ct(.56,.5)}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uVignetteStrength;
    uniform float uWarmth;
    uniform float uDofStrength;
    uniform float uDofFocusRadius;
    uniform vec2 uDofFocusCenter;

    varying vec2 vUv;

    void main() {
      vec4 baseSample = texture2D(tDiffuse, vUv);
      vec3 col = baseSample.rgb;

      // Subtle stop-motion miniature diorama / cutscene bokeh DoF
      if (uDofStrength > 0.005) {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 delta = (vUv - uDofFocusCenter) * vec2(aspect * 0.68, 1.0);
        float dist = length(delta);
        float blurMask = smoothstep(uDofFocusRadius, uDofFocusRadius + 0.46, dist) * uDofStrength;
        if (blurMask > 0.005) {
          vec2 texel = (1.0 / max(uResolution, vec2(1.0))) * (1.5 + blurMask * 5.2);
          vec3 acc = col * 0.22;
          acc += texture2D(tDiffuse, vUv + vec2( texel.x,  0.0)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2(-texel.x,  0.0)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0,  texel.y)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0, -texel.y)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( texel.x,  texel.y) * 0.707).rgb * 0.075;
          acc += texture2D(tDiffuse, vUv + vec2(-texel.x,  texel.y) * 0.707).rgb * 0.075;
          acc += texture2D(tDiffuse, vUv + vec2( texel.x, -texel.y) * 0.707).rgb * 0.075;
          acc += texture2D(tDiffuse, vUv + vec2(-texel.x, -texel.y) * 0.707).rgb * 0.075;
          vec2 t2 = texel * 1.75;
          acc += texture2D(tDiffuse, vUv + vec2( t2.x,  t2.y) * 0.707).rgb * 0.035;
          acc += texture2D(tDiffuse, vUv + vec2(-t2.x,  t2.y) * 0.707).rgb * 0.035;
          acc += texture2D(tDiffuse, vUv + vec2( t2.x, -t2.y) * 0.707).rgb * 0.035;
          acc += texture2D(tDiffuse, vUv + vec2(-t2.x, -t2.y) * 0.707).rgb * 0.035;
          col = mix(col, acc, clamp(blurMask, 0.0, 0.82));
        }
      }

      col = max(col, vec3(0.0));

      // Crisp cinema split-toning: cool periwinkle-teal shadows + clean golden-apricot highlights
      // Zero muddy sepia wash!
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float shadowMask = 1.0 - smoothstep(0.04, 0.40, luma);
      float highMask = smoothstep(0.48, 0.96, luma);

      vec3 shadowTone = vec3(0.93, 0.975, 1.06);
      vec3 highlightTone = mix(vec3(1.03, 1.005, 0.96), vec3(1.05, 1.01, 0.94), uWarmth);
      col *= mix(vec3(1.0), shadowTone, shadowMask * 0.58);
      col *= mix(vec3(1.0), highlightTone, highMask * 0.50);

      // Gentle contrast clarity without crushing shadow color
      vec3 curved = col * col * (3.0 - 2.0 * clamp(col, 0.0, 1.0));
      col = mix(col, curved, 0.12);

      // Clean saturation polish
      float postLuma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float sat = mix(1.06, 1.14, uWarmth);
      col = mix(vec3(postLuma), col, sat);

      // Subtle atmospheric vignette
      vec2 vPos = vUv - 0.5;
      float vig = 1.0 - dot(vPos, vPos) * (1.18 * uVignetteStrength);
      col *= clamp(vig, 0.64, 1.0);

      gl_FragColor = vec4(col, baseSample.a);
    }
  `};class na{canvas;renderer;scene;camera;lighting;composer;bloomPass;gradePass;envRenderTarget=null;postProcessingEnabled=!0;pixelRatioCap=2;fpsSamples=[];currentFps=60;targetDof=0;currentDof=0;targetFocusCenter=new Ct(.56,.5);constructor(t){this.canvas=t,this.renderer=new dn({canvas:t,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1}),this.renderer.outputColorSpace=Mo,this.renderer.toneMapping=Pi,this.renderer.toneMappingExposure=1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=pn;const e=Math.max(window.innerWidth,1),s=Math.max(window.innerHeight,1);this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,this.pixelRatioCap)),this.renderer.setSize(e,s,!1),this.scene=new Bo,this.camera=new mn(54,e/s,.12,680),this.camera.position.set(0,14,114),this.buildGoldenHourEnvironment(),this.lighting=new oa(this.scene),this.composer=new Fn(this.renderer),this.composer.setPixelRatio(Math.min(window.devicePixelRatio||1,this.pixelRatioCap)),this.composer.setSize(e,s);const o=new Rn(this.scene,this.camera);this.composer.addPass(o),this.bloomPass=new He(new Ct(e,s),.24,.48,.92),this.composer.addPass(this.bloomPass),this.gradePass=new Li(ia),this.gradePass.uniforms.uResolution.value.set(e,s),this.composer.addPass(this.gradePass);const i=new zn;this.composer.addPass(i),window.addEventListener("resize",this.handleResize)}buildGoldenHourEnvironment(){const t=new fn(this.renderer);t.compileEquirectangularShader();const e=new Bo;e.background=new V("#5a79a8");const s=new Kt({color:"#5c7fb5",side:wo}),o=new A(new ut(22,20,14),s);e.add(o);const i=new Kt({color:"#f0b178",side:wo}),n=new A(new dt(20,20,8.5,24,1,!0),i);n.position.y=1.2,e.add(n);const r=new A(new Ri(4.4,24),new Kt({color:new V(3.4,2.55,1.5)}));r.position.set(4.1,5.6,-17.8),r.lookAt(0,0,0),e.add(r);const l=new A(new as(42,42),new Kt({color:"#2b3d47"}));l.rotation.x=-Math.PI/2,l.position.y=-7,e.add(l);const c=new A(new as(14,8),new Kt({color:"#c8d6eb"}));c.position.set(3,4,15),c.lookAt(0,0,0),e.add(c),this.envRenderTarget=t.fromScene(e,.04),this.scene.environment=this.envRenderTarget.texture,this.scene.environmentIntensity=.42,o.geometry.dispose(),s.dispose(),n.geometry.dispose(),i.dispose(),r.geometry.dispose(),r.material.dispose(),l.geometry.dispose(),l.material.dispose(),c.geometry.dispose(),c.material.dispose(),t.dispose()}applySettings(t){const e=Zs[t.graphicsPreset];this.pixelRatioCap=e.pixelRatioCap,this.postProcessingEnabled=t.postProcessing;const s=Math.min(window.devicePixelRatio||1,this.pixelRatioCap);this.renderer.setPixelRatio(s),this.composer.setPixelRatio(s),this.renderer.shadowMap.enabled=t.shadowQuality!=="off",this.lighting.applyShadowQuality(t.shadowQuality,e.shadowMapSize),this.camera.far=Math.max(e.drawDistance,680),this.camera.updateProjectionMatrix(),this.lighting.setDrawDistance(e.drawDistance),this.bloomPass.enabled=t.postProcessing,this.handleResize()}setCutsceneDof(t,e=.56,s=.5){this.targetDof=B.clamp(t,0,1),this.targetFocusCenter.set(e,s)}getMaxAnisotropy(){return Math.min(8,this.renderer.capabilities.getMaxAnisotropy())}getFps(){return Math.round(this.currentFps)}recordFrameDelta(t){if(t<=1e-4)return;const e=Math.min(240,1/t);this.fpsSamples.push(e),this.fpsSamples.length>30&&this.fpsSamples.shift();let s=0;for(let i=0;i<this.fpsSamples.length;i++)s+=this.fpsSamples[i];this.currentFps=s/this.fpsSamples.length;const o=1-Math.exp(-t*4.5);this.currentDof=B.lerp(this.currentDof,this.targetDof,o),this.gradePass.uniforms.uDofStrength.value=this.currentDof,this.gradePass.uniforms.uDofFocusCenter.value.lerp(this.targetFocusCenter,o),this.gradePass.uniforms.uWarmth.value=this.lighting.getWarmth()}render(){this.postProcessingEnabled?this.composer.render():this.renderer.render(this.scene,this.camera)}handleResize=()=>{const t=Math.max(window.innerWidth,1),e=Math.max(window.innerHeight,1),s=Math.min(window.devicePixelRatio||1,this.pixelRatioCap);this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(s),this.renderer.setSize(t,e,!1),this.composer.setPixelRatio(s),this.composer.setSize(t,e),this.bloomPass.setSize(t,e),this.gradePass.uniforms.uResolution.value.set(t*s,e*s)};dispose(){window.removeEventListener("resize",this.handleResize),this.lighting.dispose(),this.envRenderTarget&&this.envRenderTarget.dispose(),this.composer.dispose(),this.renderer.dispose()}}const js="the_last_thread_save_v1",qo="the_last_thread_settings_v1",aa=new Set(["low","medium","high","ultra"]),ra=new Set(["off","low","medium","high"]),la=new Set(Pe);function je(a,t,e){return Math.max(t,Math.min(e,a))}function Zo(a){try{return window.localStorage.getItem(a)}catch{return null}}function $o(a,t){try{return window.localStorage.setItem(a,t),!0}catch{return!1}}function ca(a){try{window.localStorage.removeItem(a)}catch{}}class ha{loadSettings(){const t=Cn(),e=Zo(qo);if(!e)return t;try{const s=JSON.parse(e);if(!s||typeof s!="object")return t;typeof s.graphicsPreset=="string"&&aa.has(s.graphicsPreset)&&(t.graphicsPreset=s.graphicsPreset),typeof s.shadowQuality=="string"&&ra.has(s.shadowQuality)&&(t.shadowQuality=s.shadowQuality),typeof s.microfiberDensity=="number"&&Number.isFinite(s.microfiberDensity)&&(t.microfiberDensity=je(s.microfiberDensity,.25,1.5)),typeof s.postProcessing=="boolean"&&(t.postProcessing=s.postProcessing),typeof s.masterVolume=="number"&&Number.isFinite(s.masterVolume)&&(t.masterVolume=je(s.masterVolume,0,1)),typeof s.musicVolume=="number"&&Number.isFinite(s.musicVolume)&&(t.musicVolume=je(s.musicVolume,0,1)),typeof s.sfxVolume=="number"&&Number.isFinite(s.sfxVolume)&&(t.sfxVolume=je(s.sfxVolume,0,1)),typeof s.mouseSensitivity=="number"&&Number.isFinite(s.mouseSensitivity)&&(t.mouseSensitivity=je(s.mouseSensitivity,.2,2.5)),typeof s.showFps=="boolean"&&(t.showFps=s.showFps)}catch{return t}return t}saveSettings(t){try{$o(qo,JSON.stringify(t))}catch{}}hasSave(){return this.loadSave()!==null}loadSave(){const t=Zo(js);if(!t)return null;try{const e=JSON.parse(t);if(!e||typeof e!="object"||!Array.isArray(e.playerPos)||e.playerPos.length!==3||!e.playerPos.every(i=>typeof i=="number"&&Number.isFinite(i)))return null;const s=i=>Array.isArray(i)?i.filter(n=>typeof n=="string"):[],o=Array.isArray(e.unlockedColors)?e.unlockedColors.filter(i=>typeof i=="string"&&la.has(i)):[];return{playerPos:[e.playerPos[0],e.playerPos[1],e.playerPos[2]],restoredIds:s(e.restoredIds),unraveledIds:s(e.unraveledIds),collectedIds:s(e.collectedIds),unlockedColors:o,playtimeSec:typeof e.playtimeSec=="number"&&Number.isFinite(e.playtimeSec)?Math.max(0,e.playtimeSec):0,timestamp:typeof e.timestamp=="number"&&Number.isFinite(e.timestamp)?e.timestamp:Date.now()}}catch{return null}}saveGame(t){try{$o(js,JSON.stringify(t))}catch{}}clearSave(){ca(js)}}const Bi=320,ua=Bi/2,ns=2.65,ae=3.2;function We(a,t,e){return a<t?t:a>e?e:a}function ot(a,t,e){const s=We((e-a)/(t-a),0,1);return s*s*(3-2*s)}function Ut(a,t,e){return a+(t-a)*e}function fs(a,t){const e=Math.sin(a*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function Ii(a,t){const e=Math.floor(a),s=Math.floor(t),o=a-e,i=t-s,n=o*o*(3-2*o),r=i*i*(3-2*i),l=fs(e,s),c=fs(e+1,s),h=fs(e,s+1),u=fs(e+1,s+1);return Ut(Ut(l,c,n),Ut(h,u,n),r)}function me(a,t,e=4){let s=0,o=.5,i=1,n=0;for(let r=0;r<e;r++)s+=o*(Ii(a*i,t*i)*2-1),n+=o,o*=.5,i*=2.03;return s/n}function Qs(a,t,e=4){let s=0,o=.52,i=1,n=0;for(let r=0;r<e;r++){const l=1-Math.abs(Ii(a*i,t*i)*2-1);s+=o*l*l,n+=o,o*=.48,i*=2.06}return s/n}function Ko(a,t,e,s,o,i){const n=o-e,r=i-s,l=n*n+r*r;if(l<1e-6)return Math.hypot(a-e,t-s);const c=We(((a-e)*n+(t-s)*r)/l,0,1);return Math.hypot(a-(e+n*c),t-(s+r*c))}const jo=[[0,100,4.5,87.5,3.2],[-6.5,70.5,-2,60,3.6],[-2,60,0,44,3.6],[0,44,0,26,4],[0,26,0,12,4.8],[0,12,-24,14,3.4],[-24,14,-44,18,3.2],[-44,18,-62,16,3.2],[-62,16,-76,12,3.6],[-76,12,-88,28,2.8],[0,12,24,16,3.4],[24,16,48,20,3.2],[48,20,62,20,3.2],[0,12,0,-14,4],[0,-14,0,-34,3.6],[0,-34,0,-56,3.4],[0,-56,0,-76,3.6],[0,-76,0,-90,4.6]],Qo=[[0,99.5,5.5,13.5,13.8],[5.2,87.2,3.8,7.6,11.4],[-6.8,70.2,4.2,8,10.6],[-1,59,6,13.5,10.5],[0,12,11,22,9.2],[-18,24,5.2,11,9.4],[18,24,5.2,11,9.4],[-22,8,5.2,11,9.5],[22,8,5.2,11,9.5],[-15,-6,5.2,11,9.8],[16,-6,5.2,11,9.8],[-76,12,8.5,18,10.2],[-92,32,6,13,12.6],[78,18,8,15,5.8],[68,32,4.5,9.5,4.8],[92,36,5.5,11,5.2],[94,2,5.5,11.5,6.2],[0,-28,7,14,13.2],[0,-54,7.5,15,17.5],[0,-102,22,38,26.5]];class da{size=Bi;halfSize=ua;segments=240;mesh=null;geometry=null;getPathWeight(t,e){let s=0;for(let o=0;o<jo.length;o++){const[i,n,r,l,c]=jo[o],h=Ko(t,e,i,n,r,l);if(h<c+2){const u=1-ot(c*.45,c+1.6,h);u>s&&(s=u)}}return s}getValleyStreamZ(t){return 79+Math.sin(t*.055)*3.8+Math.cos(t*.025)*1.2}getWaterDepth(t,e){const s=this.getHeightAt(t,e),o=t>36?ae:ns,i=t>-72&&t<74&&Math.abs(e-this.getValleyStreamZ(t))<13,n=t>46&&t<128&&e>-24&&e<66;return(i||n)&&s<o?o-s:0}isWaterAt(t,e){return this.getWaterDepth(t,e)>.14}getWaterSurfaceY(t){return t>36?ae:ns}getBiomeAt(t,e){return Math.hypot(t,e+102)<34||e<-82?"tree":e<-18&&Math.abs(t)<62?"mountains":e>48&&Math.abs(t)<68?"valley":t<-34?"forest":t>34?"coast":e>=-18&&e<=48&&Math.abs(t)<=36?"village":e<0?"mountains":"valley"}getHeightAt(t,e){let s=8.5;const o=me(t*.015+3.1,e*.015-1.7,3)*5.2,i=me(t*.045-7.4,e*.045+4.2,2)*.95;if(s+=o+i,e>64){const y=ot(64,96,e),P=ot(86,108,e)*3.8,M=ot(16,56,Math.abs(t))*5.8*y;s=Ut(s,11.8+P+i*.7,y*.75)+M}const n=ot(-28,-56,t)*(1-ot(48,80,Math.abs(e-12)));if(n>.001){const y=(me(t*.025+11.2,e*.025+2.3,3)*.5+.5)*6.8;s+=y*n;const P=-54+Math.sin(e*.07)*3.5,M=Math.abs(t-P),R=1-ot(26,44,Math.abs(e-16));if(M<11&&R>.001){const k=(1-ot(2.4,10.2,M))*R;s=Ut(s,3.6,k*.86)}}const r=80+Math.sin(e*.05)*8,l=Math.abs(t-r),c=Math.abs(e-22),h=(1-ot(14,34,l))*(1-ot(24,44,c));h>.001&&(s=Ut(s,1.35,h*.94));const u=Math.hypot((t-115)*.72,(e+18)*.85),f=(1-ot(10,34,u))*27,d=Math.hypot((t-101)*.85,(e+3)*.9),m=1-ot(4,15,d),g=f>.5?Math.floor(f/3.8)*3.8+ot(.12,.88,f%3.8/3.8)*3.8:0;if(s+=g*(1-m*.78),m>.05&&(s=Ut(s,1.5,m*.7)),e<-12){const y=ot(-12,-96,e),P=1-ot(14,54,Math.abs(t)),M=ot(14,52,Math.abs(t))*y*16.5,R=y*18.4;s=Ut(s,8.6+R+i*.5,y*.88*P+y*.35),s+=M*(1-ot(16,42,Math.hypot(t,e+102)));const k=-42+Math.sin(t*.08)*2.2,T=Math.abs(e-k),F=1-ot(16,36,Math.abs(t));if(T<9.5&&F>.001){const H=(1-ot(2.4,8.8,T))*F;s=Ut(s,6,H*.92)}const D=ot(-60,-72,e),L=1-ot(14,34,Math.abs(t));s+=D*4.5*L}const b=this.getValleyStreamZ(t),v=Math.abs(e-b),x=ot(-78,-42,t)*(1-ot(55,82,t));if(v<12.2&&x>.001){const P=8.4+(1-ot(6,22,Math.abs(t+3)))*2.2,M=(1-ot(3.4,P,v))*x;s=Ut(s,1.65,M*.97)}const w=Ko(t,e,68,42,54,79);if(w<10.5){const y=1-ot(2.6,9.5,w);s=Ut(s,1.75,y*.88)}for(let y=0;y<Qo.length;y++){const[P,M,R,k,T]=Qo[y],F=Math.hypot(t-P,e-M);if(F<k){const D=1-ot(R,k,F);s=Ut(s,T,D)}}const S=Math.max(Math.abs(t),Math.abs(e));if(S>124){const y=ot(124,159,S),P=Qs(t*.018+1.4,e*.018-2.1,3);s+=y*(14+P*14)}return s}getNormalAt(t,e,s=new p){const i=this.getHeightAt(t-.55,e),n=this.getHeightAt(t+.55,e),r=this.getHeightAt(t,e-.55),l=this.getHeightAt(t,e+.55);return s.set(i-n,2*.55,r-l).normalize()}buildMesh(t){const e=this.segments,s=new as(this.size,this.size,e,e);s.rotateX(-Math.PI/2);const o=s.attributes.position,i=s.attributes.uv,n=o.count,r=new Float32Array(n*3),l=new V("#4a6e2e"),c=new V("#788c38"),h=new V("#234c31"),u=new V("#193825"),f=new V("#b59f74"),d=new V("#3b6d54"),m=new V("#5d7f39"),g=new V("#5c6066"),b=new V("#5d7a39"),v=new V("#a8906a"),x=new V("#27485c"),w=new V,S=new p;for(let P=0;P<n;P++){const M=o.getX(P),R=o.getZ(P),k=this.getHeightAt(M,R);o.setY(P,k),i.setXY(P,(M+this.halfSize)/this.size,(R+this.halfSize)/this.size);const T=ot(-26,-54,M)*(1-ot(55,85,Math.abs(R-12))),F=ot(28,56,M)*(1-ot(55,85,Math.abs(R-16))),D=(1-ot(20,42,Math.abs(M)))*(1-ot(22,46,Math.abs(R-14))),L=1-ot(18,36,Math.hypot(M,R+102)),H=We(me(M*.05+2.1,R*.05-1.4,2)*.5+.5,0,1);w.copy(l).lerp(c,H*.5),w.lerp(m,D*.85),w.lerp(h,T*.92),T>.2&&w.lerp(u,T*(1-H)*.45),w.lerp(d,F*.72);const G=this.getWaterSurfaceY(M),j=1-ot(0,2,Math.abs(k-G));k<G+2&&(M>36||Math.abs(R-this.getValleyStreamZ(M))<13)&&w.lerp(f,j*.55),k<G-.15&&w.lerp(x,ot(G,G-1.2,k)*.88),w.lerp(b,L*.9),this.getNormalAt(M,R,S);const W=1-We(S.y,0,1);W>.12&&w.lerp(g,ot(.12,.36,W)*.88);const _=this.getPathWeight(M,R);_>.01&&k>G+.4&&W<.24&&w.lerp(v,_*.65);const N=me(M*.1+5.2,R*.1-3.7,2)*.045;w.offsetHSL(0,0,N),r[P*3]=w.r,r[P*3+1]=w.g,r[P*3+2]=w.b}s.setAttribute("color",new St(r,3)),s.computeVertexNormals(),s.computeBoundingSphere(),s.computeBoundingBox();const y=new A(s,t);return y.name="WoolTerrain",y.receiveShadow=!0,y.castShadow=!1,this.geometry=s,this.mesh=y,y}buildAlpineHorizonRing(t){const n=[],r=[],l=[],c=[],h=new V("#47626e"),u=new V("#667b94"),f=new V("#eef2f8"),d=new V;for(let S=0;S<=28;S++){const y=S/28,P=Ut(144,325,y);for(let M=0;M<=192;M++){const T=(M===192?0:M)/192*Math.PI*2,F=Math.cos(T)*P,D=Math.sin(T)*P,L=Qs(F*.0085+4.3,D*.0085-2.7,4),H=Qs(F*.019-8.1,D*.019+5.4,3),G=me(F*.045,D*.045,2)*3.5,j=Math.atan2(-210,48),W=Math.abs(Math.atan2(Math.sin(T-j),Math.cos(T-j))),_=1-.52*(1-ot(.08,.34,W)),N=.72+.58*ot(.2,-.85,Math.sin(T)),X=1+.45*Math.exp(-Math.pow(T+.62,2)/.14),I=Math.sin(Math.pow(y,.78)*Math.PI*.92);let et=Ut(-4,-10,y)+I*(28+L*56+H*22)*N*X*_+G*I;S===0?et=-14:S===1&&(et=Math.min(et,2)),S===28&&(et=-28),n.push(F,et,D),r.push(M/192*28,y*7);const mt=42+me(F*.028+1.1,D*.028-3.3,3)*9.5,xt=ot(mt,mt+16,et);d.copy(h).lerp(u,ot(14,42,et)),d.lerp(f,We(xt,0,.95)),l.push(d.r,d.g,d.b)}}const m=193;for(let S=0;S<28;S++)for(let y=0;y<192;y++){const P=S*m+y,M=P+1,R=P+m,k=R+1;c.push(P,R,M),c.push(M,R,k)}const g=new Gt;g.setAttribute("position",new At(n,3)),g.setAttribute("uv",new At(r,2)),g.setAttribute("color",new At(l,3)),g.setIndex(c),g.computeVertexNormals();const b=g.attributes.normal,v=g.attributes.color,x=g.attributes.position;for(let S=0;S<x.count;S++){const y=x.getX(S),P=x.getY(S),M=x.getZ(S),R=b.getY(S),T=40+me(y*.028+1.1,M*.028-3.3,3)*9.5,F=ot(T,T+14,P)*ot(.45,.82,R);d.copy(h).lerp(u,ot(14,42,P)),d.lerp(f,We(F,0,.96)),v.setXYZ(S,d.r,d.g,d.b)}v.needsUpdate=!0;const w=new A(g,t);return w.name="AlpineHorizonRange",w.receiveShadow=!1,w.castShadow=!1,w.frustumCulled=!1,w}}function pa(a,t={}){const e={red:nt(a,{color:"#c42e28",sheenColor:"#ff9d7e",emissive:"#6e110d",emissiveIntensity:.45,colorChannel:"red",repeat:[3,3]}),green:nt(a,{color:"#2e8c4c",sheenColor:"#9af5b3",emissive:"#0e4a22",emissiveIntensity:.42,colorChannel:"green",repeat:[3,3]}),blue:nt(a,{color:"#2a7eb3",sheenColor:"#8cd8ff",emissive:"#0b3a5e",emissiveIntensity:.45,colorChannel:"blue",repeat:[3,3]}),yellow:nt(a,{color:"#e09b28",sheenColor:"#ffe79e",emissive:"#754708",emissiveIntensity:.48,colorChannel:"yellow",repeat:[3,3]})},s=t.greatTreeFoliageMat??Xo(a,{color:"#ffffff",subsurfaceColor:"#ffbe47",colorChannel:"multi",windAmplitude:.14,alphaCutoff:.36,subsurfaceStrength:1.05,unrestoredWarmth:.78}),o=t.pineFoliageMat??Xo(a,{color:"#ffffff",subsurfaceColor:"#7eb87a",colorChannel:"green",windAmplitude:.08,alphaCutoff:.38,subsurfaceStrength:.55,unrestoredWarmth:.35});return{terrain:$n(a,{repeat:[96,96],normalScale:.3,bumpScale:.08,colorChannel:"multi"}),alpineRangeMat:Re(a,{color:"#ffffff",sheenColor:"#d9e4f5",vertexColors:!0,colorChannel:"always",repeat:[18,8],normalScale:.95,bumpScale:.03,roughness:.94}),barkForest:Jt(a,{color:"#3f2a1d",colorChannel:"multi",repeat:[2,5]}),barkVillage:Jt(a,{color:"#63432d",colorChannel:"yellow",repeat:[2,4]}),barkMountain:Jt(a,{color:"#524942",colorChannel:"multi",repeat:[2,4]}),treeBarkGnarled:Jt(a,{color:"#634a35",sheenColor:"#e0bf96",colorChannel:"always",repeat:[3,6],normalScale:1.55}),pineDark:nt(a,{color:"#17382b",sheenColor:"#73b090",colorChannel:"green",repeat:[4,3],normalScale:1.35}),pineMid:nt(a,{color:"#23523a",sheenColor:"#91cf9e",colorChannel:"green",repeat:[4,3],normalScale:1.35}),pineTeal:nt(a,{color:"#214d4a",sheenColor:"#88ccc4",colorChannel:"multi",repeat:[4,3],normalScale:1.35}),pineFoliageMat:o,canopyEmerald:nt(a,{color:"#2f733f",sheenColor:"#a6e69e",colorChannel:"green",repeat:[3,3]}),canopySage:nt(a,{color:"#4f8a48",sheenColor:"#c7eb9f",colorChannel:"green",repeat:[3,3]}),canopyGold:nt(a,{color:"#d99326",sheenColor:"#ffe48f",colorChannel:"yellow",repeat:[3,3]}),canopyOrange:nt(a,{color:"#cc5b24",sheenColor:"#ffc478",colorChannel:"yellow",repeat:[3,3]}),canopyTeal:nt(a,{color:"#2b736e",sheenColor:"#91ded8",colorChannel:"blue",repeat:[3,3]}),canopyCrimson:nt(a,{color:"#b53528",sheenColor:"#ffa07a",colorChannel:"red",repeat:[3,3]}),greatTreeFoliageMat:s,mossCushion:Re(a,{color:"#486826",sheenColor:"#cce079",colorChannel:"green",repeat:[3,3],normalScale:1.25}),mossCushionAlways:Re(a,{color:"#4e6f29",sheenColor:"#e0ed87",colorChannel:"multi",repeat:[3,3],normalScale:1.25}),fernLeaf:nt(a,{color:"#346950",sheenColor:"#9cdbb5",colorChannel:"green",repeat:[2,2],side:de}),fernLeafAlways:nt(a,{color:"#3c7358",sheenColor:"#aee6c8",colorChannel:"multi",repeat:[2,2],side:de}),daisyPetal:nt(a,{color:"#f5efe2",sheenColor:"#fffbf0",colorChannel:"green",repeat:[2,2]}),daisyPetalAlways:nt(a,{color:"#f6f0e4",sheenColor:"#fffdf5",colorChannel:"always",repeat:[2,2]}),marigoldPetal:nt(a,{color:"#eb9a24",sheenColor:"#ffe68c",colorChannel:"green",repeat:[2,2]}),marigoldPetalAlways:nt(a,{color:"#ed9e26",sheenColor:"#ffeb99",colorChannel:"always",repeat:[2,2]}),rockWool:Re(a,{color:"#6b6c70",sheenColor:"#c7c5c0",colorChannel:"multi",repeat:[3,3],normalScale:1.35}),cliffCable:Uo(a,{color:"#63666c",sheenColor:"#c2c5cc",colorChannel:"multi",repeat:[4,5],normalScale:1.4}),yarnStrapCream:Jt(a,{color:"#e3d5bc",colorChannel:"multi",repeat:[1,5]}),yarnStrapCrimson:Jt(a,{color:"#c22e28",sheenColor:"#ff9a85",colorChannel:"red",repeat:[1,5]}),yarnStrapGold:Jt(a,{color:"#d99832",sheenColor:"#ffebb0",colorChannel:"yellow",repeat:[1,5]}),cottageWallCream:nt(a,{color:"#e0cfb5",colorChannel:"yellow",repeat:[4,3]}),cottageWallOchre:nt(a,{color:"#d6b078",colorChannel:"yellow",repeat:[4,3]}),cottageWallSage:nt(a,{color:"#aebc96",colorChannel:"yellow",repeat:[4,3]}),roofTerracotta:Ke(a,{color:"#b04b33",colorChannel:"yellow",repeat:[3,3]}),roofAmber:Ke(a,{color:"#c47e2d",colorChannel:"yellow",repeat:[3,3]}),roofPlum:Ke(a,{color:"#824457",colorChannel:"yellow",repeat:[3,3]}),roofTeal:Ke(a,{color:"#3f7378",colorChannel:"yellow",repeat:[3,3]}),pathRunner:Ke(a,{color:"#c4aa82",colorChannel:"multi",repeat:[2,16],normalScale:1.15}),whipStitch:Jt(a,{color:"#ede0c7",colorChannel:"yellow",repeat:[1,6]}),windowGlow:Kn(a,{colorChannel:"yellow",windowGlowColor:"#ffba52"}),woodButton:is({color:"#734525",roughness:.34,clearcoat:.55}),darkButton:is({color:"#1b1615",roughness:.18,clearcoat:.9}),goldButton:is({color:"#dea135",roughness:.26,clearcoat:.78,emissive:"#4a2c05",emissiveIntensity:.32}),crimsonButton:is({color:"#c22b2b",roughness:.25,clearcoat:.8,emissive:"#470a0a",emissiveIntensity:.25}),mushroomCapRed:nt(a,{color:"#c44235",sheenColor:"#ffa291",colorChannel:"green",repeat:[4,3]}),mushroomCapTeal:nt(a,{color:"#348f7e",sheenColor:"#9ee8d8",colorChannel:"green",repeat:[4,3]}),mushroomCapAmber:nt(a,{color:"#d4902e",sheenColor:"#ffe49e",colorChannel:"green",repeat:[4,3]}),mushroomStem:Re(a,{color:"#e8d9c0",colorChannel:"green",repeat:[2,3]}),flowerStem:nt(a,{color:"#3b7339",colorChannel:"multi",repeat:[1,2]}),flowerPetals:[ps(a,{color:"#eb6579",colorChannel:"green"}),ps(a,{color:"#f2b83d",colorChannel:"green"}),ps(a,{color:"#9c78d6",colorChannel:"green"}),ps(a,{color:"#5caee0",colorChannel:"green"})],shrineStone:Uo(a,{color:"#b0a596",sheenColor:"#f0e5d1",colorChannel:"multi",repeat:[3,3]}),shrineChannelMats:e,bridgePlank:nt(a,{color:"#9c6e46",sheenColor:"#e8cba8",colorChannel:"multi",repeat:[2,1]}),bridgeRope:Jt(a,{color:"#c2352f",sheenColor:"#ff9e8a",colorChannel:"always",repeat:[1,8]}),bridgeRopeNatural:Jt(a,{color:"#ccb690",sheenColor:"#fff0d1",colorChannel:"multi",repeat:[1,8]}),climbMat:nt(a,{color:"#bf6030",sheenColor:"#ffc694",colorChannel:"multi",repeat:[3,5]}),tangleYarn:Jt(a,{color:"#5b4a5e",sheenColor:"#c9bcd1",colorChannel:"multi",repeat:[2,6]}),skeinGold:nt(a,{color:"#f2b83a",sheenColor:"#fff2ba",emissive:"#8f590c",emissiveIntensity:.65,colorChannel:"always",repeat:[2,2]}),skeinBand:nt(a,{color:"#c22e2e",colorChannel:"always",repeat:[1,1]}),villagerHead:Re(a,{color:"#edd9c0",colorChannel:"yellow",repeat:[2,2]}),villagerTunics:[nt(a,{color:"#cf7438",colorChannel:"yellow",repeat:[3,3]}),nt(a,{color:"#45849c",colorChannel:"yellow",repeat:[3,3]}),nt(a,{color:"#618c47",colorChannel:"yellow",repeat:[3,3]}),nt(a,{color:"#ad4e60",colorChannel:"yellow",repeat:[3,3]}),nt(a,{color:"#cc9833",colorChannel:"yellow",repeat:[3,3]})],villagerScarf:nt(a,{color:"#c23530",colorChannel:"yellow",repeat:[2,1]}),grassMat:Jn(a,{colorChannel:"multi",baseColor:"#294c21",tipColor:"#8ca642",swayAmplitude:.13,playerPushRadius:1.85}),waterRiverMat:Ks(a,{isWaterfall:!1,braidCount:7,flowSpeed:.72,colorChannel:"blue"}),waterFallMat:Ks(a,{isWaterfall:!0,braidCount:6,flowSpeed:1.65,colorChannel:"blue"}),waterFallAlwaysMat:Ks(a,{isWaterfall:!0,braidCount:6,flowSpeed:1.5,colorChannel:"always"}),cloudMat:ta({opacity:.92}),sunsetSkyMat:zi(),valleyMistMat:Qn(),sunOrbMat:ea(),godRayMat:Ei({opacity:.085}),lintMat:sa({size:20,opacity:.62,colorChannel:"multi"})}}function It(a){let t=Math.floor(a*1664525+1013904223)>>>0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function rs(a,t,e=.78,s=20,o=14){const i=new ut(a,s,o),n=i.attributes.position,r=It(t),l=r()*Math.PI*2,c=r()*Math.PI*2,h=r()*Math.PI*2;for(let u=0;u<n.count;u++){const f=n.getX(u),d=n.getY(u),m=n.getZ(u),g=Math.hypot(f,d,m)||1,b=f/g,v=d/g,x=m/g,w=1+.085*Math.sin(b*3.2+l)*Math.cos(x*3+c)+.055*Math.sin(v*4+b*2.2+h)+.03*Math.cos(x*5-v*3.4+l);n.setXYZ(u,f*w,d*w*e,m*w)}return i.computeVertexNormals(),i}function $s(a=1){const t=[],e=[],s=[],o=[],i=[{rotY:0,tiltX:.25},{rotY:Math.PI/2,tiltX:-.2},{rotY:Math.PI/4,tiltX:.72}];let n=0;const r=new _e,l=new Fi,c=new p,h=new p;for(const f of i){l.set(f.tiltX,f.rotY,0),r.setFromEuler(l);const d=[[-a,-a*.85,0,0],[a,-a*.85,1,0],[-a,a*.85,0,1],[a,a*.85,1,1]];for(const[m,g,b,v]of d){const x=-(m*m+g*g)*.14;c.set(m,g,x).applyQuaternion(r),t.push(c.x,c.y,c.z),h.set(m*.45,g*.45+.65,.55).normalize().applyQuaternion(r),e.push(h.x,h.y,h.z),s.push(b,v)}o.push(n,n+1,n+2,n+1,n+3,n+2),n+=4}const u=new Gt;return u.setAttribute("position",new At(t,3)),u.setAttribute("normal",new At(e,3)),u.setAttribute("uv",new At(s,2)),u.setIndex(o),u}function ma(a,t){const e=new J;e.name="InstancedSpruceForest";const s=t.length;if(s===0)return e;const o=new dt(.14,.42,1,8);o.translate(0,.42,0);const i=new Ne(o,a.barkForest,s);i.castShadow=!0,i.receiveShadow=!0;const n=18,r=$s(1.18),l=new Ne(r,a.pineFoliageMat,s*n);l.castShadow=!0,l.receiveShadow=!0;const c=new be,h=new V,u=new V("#132c1f"),f=new V("#1e442c"),d=new V("#193b37"),m=new V("#3b6940");let g=0;for(let b=0;b<s;b++){const v=t[b],x=It(v.seed),w=v.height;c.position.set(v.x,v.y-1.2,v.z),c.rotation.set((x()-.5)*.04,x()*Math.PI*2,(x()-.5)*.04),c.scale.set(w*.11,w*.85,w*.11),c.updateMatrix(),i.setMatrixAt(b,c.matrix);const S=6,y=3;for(let P=0;P<S;P++){const M=P/(S-1),R=v.y+w*(.16+M*.8),k=w*.2*(1-M*.84),T=w*(.215*(1-M*.64)+.042),F=P*1.05+x()*.5;for(let D=0;D<y;D++){const L=F+D/y*Math.PI*2+(x()-.5)*.35,H=k*(.58+x()*.36);c.position.set(v.x+Math.cos(L)*H,R+(x()-.5)*w*.045,v.z+Math.sin(L)*H),c.rotation.set(.24+(1-M)*.2+(x()-.5)*.22,L+x()*.5,(x()-.5)*.22),c.scale.set(T*(1.14+x()*.26),T*(.82+x()*.2),T*(1.14+x()*.26)),c.updateMatrix(),l.setMatrixAt(g,c.matrix);const G=v.tone==="dark"?u:v.tone==="teal"?d:f,j=B.clamp(M*.72+(x()-.35)*.25,0,1);h.copy(G).lerp(m,j*.82),l.setColorAt(g,h),g++}}}return i.instanceMatrix.needsUpdate=!0,l.instanceMatrix.needsUpdate=!0,l.instanceColor&&(l.instanceColor.needsUpdate=!0),l.frustumCulled=!1,i.frustumCulled=!1,e.add(i,l),e}function fa(a,t){const e=new J;e.position.copy(t);const s=new pt([new p(0,-2.5,0),new p(.4,2.5,-.3),new p(1.1,6.2,-.8),new p(1.8,9.8,-1.2)]),o=new A(new zt(s,16,.52,8,!1),a.barkForest);o.castShadow=!0,e.add(o);const i=[new pt([new p(.9,5.4,-.6),new p(3.4,5.8,-1.2),new p(6.2,5.2,-1.5)]),new pt([new p(1.3,7.1,-.9),new p(4.5,7.6,-1.6),new p(8,6.9,-2)])],n=$s(.85),r=new Ne(n,a.pineFoliageMat,48),l=new be,c=new V("#0c2119");let h=0;for(let u=0;u<i.length;u++){const f=i[u],d=new A(new zt(f,12,.16,6,!1),a.barkForest);e.add(d);const m=It(880+u*71);for(let g=0;g<24;g++){const b=.15+g/23*.85,v=f.getPoint(b);l.position.set(v.x+(m()-.5)*1.1,v.y-.15+(m()-.5)*.8,v.z+(m()-.5)*1),l.rotation.set(m()*.8,m()*Math.PI*2,m()*.5);const x=(.75+m()*.55)*(1.15-b*.35);l.scale.setScalar(x),l.updateMatrix(),r.setMatrixAt(h,l.matrix),r.setColorAt(h,c),h++}}return r.instanceMatrix.needsUpdate=!0,r.instanceColor&&(r.instanceColor.needsUpdate=!0),e.add(r),e}function ga(a,t,e=9,s="#d98a26",o=a.barkVillage){const i=It(t),n=new J,r=e*.56,l=e*.062;for(let x=0;x<3;x++){const w=x*Math.PI*2/3+i()*.4,S=[];for(let P=0;P<=7;P++){const M=P/7,R=w+M*Math.PI*1.3,k=M<.18?(.18-M)*4:M>.72?(M-.72)*3.8:0,T=l*(1.1-M*.45)+k*l;S.push(new p(Math.cos(R)*T,-1+M*(r+1),Math.sin(R)*T))}const y=new A(new zt(new pt(S),12,l*.52,7,!1),o);y.castShadow=!0,y.receiveShadow=!0,n.add(y)}const c=42,h=$s(e*.145),u=new Ne(h,a.greatTreeFoliageMat,c);u.castShadow=!0,u.receiveShadow=!0;const f=new V(s),d=new V("#ffcf5e"),m=new V,g=new be,b=r+e*.18,v=e*.34;for(let x=0;x<c;x++){const w=i(),S=i(),y=w*Math.PI*2,P=Math.acos(2*S-1),M=v*Math.pow(i(),.42),R=Math.sin(P)*Math.cos(y)*M,k=Math.cos(P)*M*.68,T=Math.sin(P)*Math.sin(y)*M;g.position.set(R,b+k,T),g.rotation.set(i()*Math.PI,i()*Math.PI,i()*Math.PI);const F=.72+i()*.56;g.scale.setScalar(F),g.updateMatrix(),u.setMatrixAt(x,g.matrix);const D=B.clamp((k/v+.5)*.75+i()*.25,0,1);m.copy(f).lerp(d,D*.42),u.setColorAt(x,m)}return u.instanceMatrix.needsUpdate=!0,u.instanceColor&&(u.instanceColor.needsUpdate=!0),n.add(u),n}function va(a,t,e,s=!0,o=!1){const i=new J,n=o?a.mossCushionAlways:a.mossCushion,r=rs(t,e,.32,18,12),l=new A(r,n);return l.position.y=t*.1,l.receiveShadow=!0,i.add(l),s&&Lt(l,{color:"#567827",rimColor:"#ffe08a",length:.018,layers:3,density:.9,opacity:.6,colorChannel:o?"multi":"green"}),i}function Jo(a,t,e=.48,s=!1){const o=It(t),i=new J,n=s?a.fernLeafAlways:a.fernLeaf,r=5;for(let l=0;l<r;l++){const c=l/r*Math.PI*2+o()*.35,h=new J;h.rotation.y=c;const u=(.72+o()*.28)*e,f=(.42+o()*.16)*e,d=[new p(0,0,0),new p(0,f*.72,u*.38),new p(0,f*.94,u*.72),new p(0,f*.48,u)],m=new pt(d),g=new A(new zt(m,7,.024*e,5,!1),n);h.add(g);for(let b=1;b<=5;b++){const v=b/5.6,x=m.getPoint(v),w=(1-v*.5)*e;for(const S of[-1,1]){const y=new A(new ut(.09*w,6,5),n);y.scale.set(1.5,.32,.74),y.position.set(x.x+S*.11*w,x.y,x.z),y.rotation.y=S*-.4,y.rotation.z=S*-.25,h.add(y)}}i.add(h)}return i}function ti(a,t,e,s="wild",o=!1){const i=It(e),n=new J;n.position.copy(t);const r=s==="wild"?i()<.52?"daisy":i()<.86?"marigold":"wild":s,l=.17+i()*.13,c=new A(new dt(.012,.018,l,6),a.flowerStem);c.position.y=l*.5,n.add(c);for(let f=0;f<2;f++){const d=new A(new ut(.048,6,5),o?a.fernLeafAlways:a.fernLeaf);d.scale.set(1.55,.34,.72),d.position.set(f===0?.045:-.045,l*.36,0),d.rotation.z=f===0?.45:-.45,n.add(d)}const h=new J;if(h.position.y=l,r==="daisy"){const f=o?a.daisyPetalAlways:a.daisyPetal,d=7;for(let g=0;g<d;g++){const b=g/d*Math.PI*2,v=new A(new ut(.046,7,6),f);v.scale.set(.75,.42,1.48),v.position.set(Math.sin(b)*.068,.01,Math.cos(b)*.068),v.rotation.y=b,v.rotation.x=-.18,h.add(v)}const m=new A(new ut(.046,8,7),o?a.marigoldPetalAlways:a.marigoldPetal);m.scale.set(1,.65,1),m.position.y=.02,h.add(m)}else if(r==="marigold"){const f=o?a.marigoldPetalAlways:a.marigoldPetal;for(let m=0;m<2;m++){const g=m===0?7:5,b=m===0?.055:.032;for(let v=0;v<g;v++){const x=v/g*Math.PI*2+m*.4,w=new A(new ut(.04,7,5),f);w.scale.set(.85,.55,1.15),w.position.set(Math.sin(x)*b,.015+m*.024,Math.cos(x)*b),w.rotation.y=x,w.rotation.x=-.35-m*.25,h.add(w)}}const d=new A(new ut(.032,7,6),a.canopyOrange);d.position.y=.044,h.add(d)}else{const f=a.flowerPetals[Math.floor(i()*a.flowerPetals.length)];for(let m=0;m<6;m++){const g=m/6*Math.PI*2,b=new A(new ut(.052,7,5),f);b.scale.set(.85,.35,1.38),b.position.set(Math.sin(g)*.062,.012,Math.cos(g)*.062),b.rotation.y=g,b.rotation.x=-.24,h.add(b)}const d=new A(new ut(.04,7,6),a.goldButton);d.scale.set(1,.65,1),d.position.y=.02,h.add(d)}n.add(h);const u=.88+i()*.36;return h.scale.setScalar((o?1:.34)*u),{group:n,blossom:h,worldPos:t.clone(),baseScale:u,phase:i()*Math.PI*2,alwaysOpen:o}}function Gi(a,t=1.4,e=1,s=!1){const o=It(e),i=new J,n=rs(t,e+5,.62,18,13),r=new A(n,s?a.cliffCable:a.rockWool);r.position.y=t*.32,r.castShadow=!0,r.receiveShadow=!0,i.add(r);const l=o()>.5?a.yarnStrapCream:a.yarnStrapGold,c=new A(new Ft(t*.84,t*.065,6,16),l);c.position.y=t*.32,c.rotation.set(.5+(o()-.5)*.3,o()*1.6,.25),c.scale.set(1,.68,1),i.add(c);const h=t>1.2?2:1;for(let u=0;u<h;u++){const f=o()*Math.PI*2,d=t*(.28+o()*.16),m=new A(rs(d,e+70+u*13,.58,12,9),a.rockWool);m.position.set(Math.cos(f)*t*.82,d*.28,Math.sin(f)*t*.82),m.receiveShadow=!0,i.add(m)}return i}function Vi(a,t=2.6,e=2.1,s=a.mushroomCapRed,o=1){const i=It(o),n=new J,r=[new p(0,-.8,0),new p((i()-.5)*.25,t*.4,(i()-.5)*.25),new p(0,t,0)],l=new A(new zt(new pt(r),10,e*.24,10,!1),a.mushroomStem);l.castShadow=!0,l.receiveShadow=!0,n.add(l);const c=new A(new Ft(e*.32,e*.085,8,16),a.yarnStrapCream);c.rotation.x=Math.PI/2,c.position.y=t*.78,n.add(c);const h=[new Ct(.01,e*.44),new Ct(e*.45,e*.42),new Ct(e*.85,e*.25),new Ct(e*1.02,e*.03),new Ct(e*.96,-e*.07),new Ct(e*.22,-e*.05)],u=new A(new gn(h,22),s);u.position.y=t,u.castShadow=!0,u.receiveShadow=!0,n.add(u);for(let f=0;f<6;f++){const d=f/6*Math.PI*2+i()*.35,m=e*(.34+i()*.36),g=e*(.12+i()*.06),b=new A(new ut(g,12,8),a.yarnStrapCream);b.scale.set(1,.32,1);const v=m/e,x=v<.45?B.lerp(e*.44,e*.42,v/.45):B.lerp(e*.42,e*.25,(v-.45)/.4);b.position.set(Math.cos(d)*m,t+x+.03,Math.sin(d)*m),b.rotation.set(Math.sin(d)*.38,0,-Math.cos(d)*.38),n.add(b)}return n}function wa(a,t,e,s=1){const o=new J,i=5.9,n=5.2,r=3.25,l=new A(new kt(i+.65,2,n+.65),a.cliffCable);l.position.y=-.75,l.receiveShadow=!0,o.add(l);const c=new A(new kt(i,r,n),t);c.position.y=r*.5+.2,c.castShadow=!0,c.receiveShadow=!0,o.add(c);const h=new A(new kt(i+.2,.2,n+.2),a.barkVillage);h.position.y=.36,o.add(h);const u=[[-i/2,-n/2],[i/2,-n/2],[-i/2,n/2],[i/2,n/2]];for(const[_,N]of u){const X=new A(new dt(.24,.28,r+.38,8),a.barkVillage);X.position.set(_,r*.5+.2,N),X.castShadow=!0,o.add(X)}const f=new Io,d=i*.68,m=3.05;f.moveTo(-d,-.18),f.quadraticCurveTo(-d*.52,m*.48,0,m),f.quadraticCurveTo(d*.52,m*.48,d,-.18),f.lineTo(d-.36,-.4),f.quadraticCurveTo(d*.48,m*.36,0,m-.46),f.quadraticCurveTo(-d*.48,m*.36,-d+.36,-.4),f.closePath();const g=new Go(f,{depth:n+1.4,bevelEnabled:!0,bevelThickness:.14,bevelSize:.12,bevelSegments:2});g.translate(0,0,-6.6/2);const b=new A(g,e);b.position.y=r+.12,b.castShadow=!0,b.receiveShadow=!0,o.add(b);for(const _ of[-1,1])for(let N=-3;N<=3;N++){const X=new A(new ut(.18,8,7),a.whipStitch);X.position.set(_*(d-.08),r-.16,N*.96),o.add(X)}const v=new Io;v.moveTo(-i/2,0),v.lineTo(0,m-.36),v.lineTo(i/2,0),v.closePath();const x=new Go(v,{depth:n-.08,bevelEnabled:!1});x.translate(0,0,-5.12/2);const w=new A(x,t);w.position.y=r+.14,w.castShadow=!0,o.add(w);const S=new A(new dt(.18,.18,n+1.65,8),a.whipStitch);S.rotation.x=Math.PI/2,S.position.y=r+m+.15,o.add(S);for(let _=-3;_<=3;_++){const N=new A(new Ft(.22,.055,6,10),a.yarnStrapCrimson);N.position.set(0,r+m+.14,_*.86),o.add(N)}const y=new A(new kt(1.62,2.3,.32),a.barkVillage);y.position.set(0,1.36,n/2+.04),o.add(y);const P=new A(new kt(1.28,2.04,.24),a.bridgePlank);P.position.set(0,1.28,n/2+.09),o.add(P);const M=new A(new dt(.14,.14,.09,12),a.woodButton);M.rotation.x=Math.PI/2,M.position.set(.38,1.22,n/2+.24),o.add(M);const R=(_,N,X,I,q=1.08,et=1.12)=>{const at=new J;at.position.set(_,N,X),at.rotation.y=I;const mt=new A(new kt(q+.28,et+.28,.24),a.barkVillage);at.add(mt);const xt=new A(new kt(q,et,.14),a.windowGlow);xt.position.z=.06,at.add(xt);const yt=new A(new kt(.08,et+.04,.2),a.whipStitch);yt.position.z=.08;const Q=new A(new kt(q+.04,.08,.2),a.whipStitch);Q.position.z=.08,at.add(yt,Q);const tt=new A(new kt(q+.42,.22,.42),a.barkVillage);tt.position.set(0,-et/2-.14,.12),at.add(tt);for(let it=-1;it<=1;it++){const lt=new A(new ut(.1,7,6),it===0?a.marigoldPetalAlways:a.daisyPetalAlways);lt.position.set(it*.28,-et/2+.02,.18),at.add(lt)}o.add(at)};R(-1.88,1.98,n/2+.04,0,1.02,1.08),R(1.88,1.98,n/2+.04,0,1.02,1.08),R(-i/2-.04,1.98,.2,-Math.PI/2,1.16,1.08),R(i/2+.04,1.98,-.2,Math.PI/2,1.16,1.08);const k=new A(new Ft(.48,.09,8,18),a.whipStitch);k.position.set(0,r+1.25,n/2+.06);const T=new A(new Ri(.46,16),a.windowGlow);T.position.set(0,r+1.25,n/2+.08),o.add(k,T);for(const _ of[-1,1]){for(let X=0;X<3;X++){const I=new A(new dt(.065,.075,.85,6),a.whipStitch);I.position.set(_*(2.15+X*.58),.45,n/2+1.55),o.add(I)}const N=new A(new dt(.045,.045,1.35,6),a.barkVillage);N.rotation.z=Math.PI/2,N.position.set(_*2.72,.65,n/2+1.55),o.add(N)}const F=new J,D=new A(new kt(3.4,.34,1.7),a.bridgePlank);D.position.set(0,.22,n/2+.85),D.receiveShadow=!0,F.add(D);const L=new A(new kt(3.7,.24,1.9),e);L.position.set(0,2.78,n/2+.88),L.rotation.x=.22,L.castShadow=!0,F.add(L);for(const _ of[-1.48,1.48]){const N=new A(new dt(.12,.14,2.48,8),a.whipStitch);N.position.set(_,1.5,n/2+1.52),N.castShadow=!0,F.add(N)}const H=new A(new ut(.22,10,8),a.windowGlow);H.position.set(.95,2.28,n/2+1.38),F.add(H),o.add(F);const G=new A(new kt(.9,2.25,.9),a.cliffCable);G.position.set(1.7,r+2.2,-.9),G.rotation.z=-.05,G.castShadow=!0,o.add(G);const j=new A(new kt(1.12,.26,1.12),a.whipStitch);j.position.set(1.76,r+3.3,-.9),o.add(j);const W=[];for(let _=0;_<3;_++){const N=new A(rs(.32+_*.12,s+120+_*9,.82,14,10),a.cloudMat);N.position.set(1.8+_*.2,r+3.8+_*.82,-.9+_*.12),N.userData.baseY=N.position.y,N.userData.phase=s+_*2.1,o.add(N),W.push(N)}return{group:o,smokePuffs:W,porchGroup:F}}function Js(a,t=3.8){const e=new J,s=new pt([new p(0,-.4,0),new p(0,t*.65,0),new p(.18,t*.96,0),new p(.72,t*1.02,0),new p(.88,t*.82,0)]),o=new A(new zt(s,14,.11,7,!1),a.barkVillage);o.castShadow=!0,e.add(o);const i=new A(new Ys(.34,.28,10),a.roofTerracotta);i.position.set(.88,t*.78,0),e.add(i);const n=new A(new ut(.26,12,10),a.windowGlow);n.position.set(.88,t*.68,0),e.add(n);const r=new A(new Ys(.1,.28,7),a.yarnStrapCrimson);return r.rotation.x=Math.PI,r.position.set(.88,t*.54,0),e.add(r),e}function to(a,t=7.4,e=5.8){const s=new J,o=t/2,i=[new p(-o,-.8,0),new p(-o*.98,e*.58,0),new p(-o*.55,e*.96,0),new p(0,e*1.06,0),new p(o*.55,e*.96,0),new p(o*.98,e*.58,0),new p(o,-.8,0)],n=new pt(i),r=new A(new zt(n,24,.32,9,!1),a.barkVillage);r.castShadow=!0,r.receiveShadow=!0,s.add(r);const l=[];for(let u=0;u<=36;u++){const f=u/36,d=n.getPoint(f),m=f*Math.PI*14;l.push(new p(d.x+Math.cos(m)*.36,d.y+Math.sin(m)*.2,Math.sin(m)*.36))}const c=new A(new zt(new pt(l),42,.075,6,!1),a.yarnStrapCrimson);s.add(c);for(const u of[-1,1]){const f=new A(new dt(.48,.48,.16,16),a.goldButton);f.rotation.x=Math.PI/2,f.position.set(u*o*.94,e*.62,.26),s.add(f)}const h=[a.canopyCrimson,a.canopyGold,a.canopyEmerald,a.canopyTeal];for(let u=0;u<7;u++){const f=.24+u/6*.52,d=n.getPoint(f),m=new A(new Ys(.3,.64,3),h[u%h.length]);m.rotation.x=Math.PI,m.position.set(d.x,d.y-.52,0),s.add(m)}return s}function ya(a,t,e,s,o,i,n=!1){const r=n?.68:1,l=new J;l.position.copy(e),l.rotation.y=s;const c=new J;c.name="bodyRoot",c.scale.setScalar(r),l.add(c);const h=a.villagerTunics[i%a.villagerTunics.length],u=new A(new dt(.22,.42,.92,14),h);u.position.y=.48,u.castShadow=!0,u.receiveShadow=!0,c.add(u);const f=new A(new Ft(.41,.055,7,16),a.whipStitch);f.rotation.x=Math.PI/2,f.position.y=.08,c.add(f);const d=new A(new Ft(.24,.08,8,16),a.villagerScarf);d.rotation.x=Math.PI/2,d.position.y=.92,c.add(d);const m=new A(new ut(.27,16,14),a.villagerHead);m.position.y=1.18,m.castShadow=!0,c.add(m);const g=new A(new ut(.285,14,12,0,Math.PI*2,0,Math.PI*.56),h);g.position.y=1.21,g.rotation.x=-.15,c.add(g);const b=new A(new ut(.085,8,8),a.whipStitch);b.position.set(0,1.5,-.06),c.add(b);for(const y of[-.095,.095]){const P=new A(new ut(.042,8,8),a.darkButton);P.position.set(y,1.2,.24),c.add(P)}const v=new J;v.name="leftArm",v.position.set(-.28,.84,0);const x=new A(new Ue(.075,.32,6,8),h);x.position.y=-.18,x.rotation.z=.25,v.add(x),c.add(v);const w=new J;w.name="rightArm",w.position.set(.28,.84,0);const S=new A(new Ue(.075,.32,6,8),h);if(S.position.y=-.18,S.rotation.z=-.25,w.add(S),c.add(w),n){const y=new A(new dt(.22,.16,.22,12),a.bridgePlank);y.position.set(0,.56,.34),c.add(y);const P=new A(new ut(.13,14,12),a.shrineChannelMats.red);P.name="finaleRedYarnBall",P.position.set(0,.68,.34),c.add(P)}return{id:t,position:e.clone(),mesh:l,awakened:!1,phase:o,isChild:n}}function ba(a,t){const e=new J;e.position.copy(t);const s=new A(new dt(.72,.72,.18,22),a.goldButton);s.rotation.x=Math.PI/2,s.castShadow=!0,e.add(s);const o=new A(new Ft(.66,.09,10,22),a.goldButton);e.add(o);const i=new A(new Ft(.88,.065,8,20),a.bridgeRope);i.rotation.y=Math.PI/2,e.add(i);for(const n of[Math.PI/4,-Math.PI/4]){const r=new A(new Ue(.06,.52,4,8),a.bridgeRope);r.rotation.z=n,r.position.z=.08,e.add(r)}return e}function Ma(a,t,e){const s=new J,o=t.clone().add(new p(0,1.9,0)),i=e.clone().lerp(t,.45).add(new p(0,(t.y-e.y)*.35+2,0)),n=e.clone().add(new p(0,-1.5,0)),r=new pt([n,e.clone().add(new p(0,1.4,0)),i,o,t.clone().add(new p(0,.9,0))]),l=new A(new zt(r,22,.24,9,!1),a.barkVillage);l.castShadow=!0,l.receiveShadow=!0,s.add(l);const c=new A(new Ft(.28,.075,8,14),a.bridgeRope);c.position.copy(o),c.rotation.x=Math.PI/2,s.add(c);const h=new A(new dt(.06,.06,.9,8),a.bridgeRope);h.position.copy(t).add(new p(0,.62,0)),s.add(h);const u=Gi(a,1.05,Math.abs(e.x*7+e.z*11),!1);return u.position.copy(e),s.add(u),s}function Sa(a,t){const e=new J;e.position.copy(t);for(let i=0;i<3;i++){const n=new A(new Ft(.36,.14,10,20),a.skeinGold);n.scale.set(.62,1.38,.72),n.rotation.y=i*Math.PI/3,n.castShadow=!0,e.add(n)}const s=new A(new dt(.24,.24,.24,14),a.skeinBand);e.add(s);const o=new A(new Ft(.68,.025,6,20),a.skeinGold);return o.rotation.x=Math.PI/2,e.add(o),e}function gs(a,t,e){const s=new J;s.position.copy(e);const o=a.shrineChannelMats[t],i=new A(new dt(3.8,4.3,1.6,20),a.shrineStone);i.position.y=-.5,i.receiveShadow=!0,s.add(i);const n=new A(new dt(2.9,3.3,.42,20),a.shrineStone);n.position.y=.45,n.receiveShadow=!0,s.add(n);const r=new A(new Ft(2.95,.12,8,26),o);r.rotation.x=Math.PI/2,r.position.y=.66,s.add(r);const l=[];for(let d=0;d<4;d++){const m=d/4*Math.PI*2+Math.PI/4,g=Math.cos(m),b=Math.sin(m),v=new pt([new p(g*2.55,.55,b*2.55),new p(g*2.8,2.6,b*2.8),new p(g*1.45,4.55,b*1.45),new p(g*.25,5.1,b*.25)]),x=new A(new zt(v,18,.24,9,!1),d%2===0?o:a.whipStitch);x.castShadow=!0,x.scale.setScalar(.18),s.add(x),l.push(x)}const c=new J;c.position.y=2.45;const h=new A(new dt(.68,.68,1.35,18),o);h.castShadow=!0,c.add(h);for(const d of[-.72,.72]){const m=new A(new dt(.95,.95,.14,20),a.woodButton);m.position.y=d,c.add(m)}const u=new A(new Ft(1.32,.08,8,26),o);return u.rotation.x=.5,c.add(u),c.scale.setScalar(.38),s.add(c),{group:s,onProgress:d=>{const m=Math.max(0,Math.min(1,d));for(let b=0;b<l.length;b++){const v=Math.max(0,Math.min(1,(m-b*.14)/.44)),x=.18+.82*(v*v*(3-2*v));l[b].scale.set(x,x,x)}const g=.38+.68*m;c.scale.setScalar(g)},spoolMesh:c}}function Ca(a,t,e){const s=new J;s.position.copy(t);const o=["red","green","blue","yellow"],i=[],n=[],r=[];for(let k=0;k<8;k++){const T=k/8*Math.PI*2,F=[],D=T+1.15;for(let N=0;N<=16;N++){const X=N/16,I=T+X*Math.PI*.82;let q=3.5*(1-X*.25);if(X<.3){const mt=(.3-X)/.3;q+=mt*mt*13.5}else if(X>.56){const mt=(X-.56)/.44;q+=mt*mt*20.5}const et=X>.56?B.lerp(I,D,(X-.56)/.44):I,at=-2.4+X*28+(X>.65?Math.sin((X-.65)/.35*Math.PI)*3.8:0);F.push(new p(Math.cos(et)*q,at,Math.sin(et)*q))}const L=new pt(F),H=new A(new zt(L,34,1.38,10,!1),a.treeBarkGnarled);H.castShadow=!0,H.receiveShadow=!0,s.add(H),r.push({pos:L.getPoint(.84),radius:8.5}),r.push({pos:L.getPoint(.98),radius:7.4});const G=L.getPoint(.72),j=G.clone().add(new p(Math.cos(D+.4)*5.2,6.8,Math.sin(D+.4)*5.2)),W=j.clone().add(new p(Math.cos(D+.25)*4.5,6.2,Math.sin(D+.25)*4.5)),_=new A(new zt(new pt([G,j,W]),14,.72,8,!1),a.treeBarkGnarled);_.castShadow=!0,s.add(_),r.push({pos:W,radius:8})}r.push({pos:new p(0,39.5,0),radius:11.5}),r.push({pos:new p(0,44.5,0),radius:8.5}),r.push({pos:new p(-7,37,5),radius:9}),r.push({pos:new p(7,37.5,4),radius:9}),r.push({pos:new p(0,35,-8),radius:9.5});for(let k=0;k<4;k++){const T=o[k],F=k/4*Math.PI*2+.32,D=[];for(let H=0;H<=16;H++){const G=H/16,j=F+G*Math.PI*1.65;let W=3.85*(1-G*.22);G<.24&&(W+=((.24-G)/.24)**2*9.5),G>.68&&(W+=((G-.68)/.32)**2*11.5),D.push(new p(Math.cos(j)*W,-1.6+G*30,Math.sin(j)*W))}const L=new A(new zt(new pt(D),34,.66,9,!1),a.shrineChannelMats[T]);L.castShadow=!0,s.add(L),T==="red"&&i.push(L)}const l=1150,c=$s(2.65),h=new Ne(c,a.greatTreeFoliageMat,l);h.castShadow=!0,h.receiveShadow=!0,h.frustumCulled=!1;const u=It(9001),f=new be,d=new V("#8f2318"),m=new V("#cc3b1f"),g=new V("#eb701c"),b=new V("#ffbe38"),v=new V("#ffe87a"),x=new V("#52241a"),w=new V;for(let k=0;k<l;k++){const T=r[k%r.length],F=u(),D=u(),L=F*Math.PI*2,H=Math.acos(2*D-1),G=T.radius*(.32+.76*Math.pow(u(),.55)),j=T.pos.x+Math.sin(H)*Math.cos(L)*G,W=T.pos.y+Math.cos(H)*G*.64,_=T.pos.z+Math.sin(H)*Math.sin(L)*G;f.position.set(j,W,_),f.rotation.set(u()*Math.PI,u()*Math.PI*2,u()*Math.PI);const N=.62+u()*.78;f.scale.set(N*(.9+u()*.3),N*(.75+u()*.3),N*(.9+u()*.3)),f.updateMatrix(),h.setMatrixAt(k,f.matrix);const X=B.clamp((W-23)/26,0,1),I=B.clamp((j+20)/42,0,1),q=B.clamp(Math.hypot(j,_)/26,0,1),et=B.clamp(X*.55+I*.32+(u()-.5)*.22,0,1);et<.25?w.copy(x).lerp(d,et/.25):et<.52?w.copy(d).lerp(m,(et-.25)/.27):et<.78?w.copy(m).lerp(g,(et-.52)/.26):w.copy(g).lerp(b,(et-.78)/.22),q>.68&&I>.45&&X>.35&&w.lerp(v,(q-.68)*1.45),h.setColorAt(k,w)}h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0),s.add(h);for(let k=0;k<12;k++){const T=k/12*Math.PI*2,F=11.5+k%3*4,D=7.2+k%4*2,L=o[k%4],H=new A(new dt(.11,.04,D,6),a.shrineChannelMats[L]);H.position.set(Math.cos(T)*F,27.5-D*.5,Math.sin(T)*F),H.userData.phase=k*.9,H.userData.baseX=H.position.x,s.add(H),n.push(H)}const S=e.clone().sub(t),y=new J;y.position.copy(S);const P=new A(new dt(4.2,4.8,.7,24),a.shrineStone);P.position.y=.15,P.receiveShadow=!0,y.add(P);const M=new A(new dt(1.15,1.45,1.2,16),a.shrineStone);M.position.y=.95,M.castShadow=!0,y.add(M);for(let k=0;k<4;k++){const T=o[k],F=(k-1.5)*.85,D=new pt([new p(F*.4,.55,0),new p(F*1.1,.48,-S.z*.45),new p(F*.9,1.2,-S.z*.88)]),L=new A(new zt(D,16,.14,7,!1),a.shrineChannelMats[T]);y.add(L)}const R=new A(new Ft(.62,.12,8,20),a.shrineChannelMats.red);return R.position.y=2.05,y.add(R),s.add(y),{group:s,redCoreStrands:i,hangingRibbons:n,altarSocket:R}}function xa(){const a=[],t=[],e=[],s=[],o=[{angle:.15,height:.4,width:.056,lean:.16,offset:.04},{angle:1.42,height:.32,width:.052,lean:.19,offset:.06},{angle:2.68,height:.37,width:.054,lean:.15,offset:.05},{angle:3.95,height:.29,width:.05,lean:.2,offset:.07},{angle:5.18,height:.35,width:.052,lean:.17,offset:.06}],i=3;let n=0;for(let l=0;l<o.length;l++){const{angle:c,height:h,width:u,lean:f,offset:d}=o[l],m=Math.cos(c),g=Math.sin(c);for(let b=0;b<=i;b++){const v=b/i,x=u*(1-v*.88),w=h*(v-.16*v*v*v),S=d+f*Math.pow(v,1.65),y=-g*x,P=m*x,M=m*S,R=g*S;a.push(M-y,w,R-P),a.push(M+y,w,R+P);const k=m*.38,T=.91,F=g*.38;if(t.push(k,T,F,k,T,F),e.push(0,v,1,v),b<i){const D=n+b*2,L=D+2;s.push(D,D+1,L),s.push(D+1,L+1,L)}}n+=(i+1)*2}const r=new Gt;return r.setAttribute("position",new At(a,3)),r.setAttribute("normal",new At(t,3)),r.setAttribute("uv",new At(e,2)),r.setIndex(s),r}function Pa(a,t,e,s=24e3){const o=xa(),i=new Ne(o,t.grassMat,s);i.name="WoolGrassField",i.frustumCulled=!1;const n=It(4242),r=new be,l=new V,c=new p;let h=0,u=0;const f=s*6;for(;h<s&&u<f;){u++;const d=h<s*.26,m=d?(n()*2-1)*26:(n()*2-1)*124,g=d?86+n()*22:(n()*2-1)*124;if(a.isWaterAt(m,g)||a.getPathWeight(m,g)>.38)continue;const b=a.getHeightAt(m,g);if(b<a.getWaterSurfaceY(m)+.35||b>27.5||(a.getNormalAt(m,g,c),c.y<.78))continue;let v=!1;for(let y=0;y<e.length;y++){const P=e[y];if((m-P.x)**2+(g-P.z)**2<P.r*P.r){v=!0;break}}if(v)continue;const x=a.getBiomeAt(m,g);if(x==="mountains"&&n()>.36)continue;const w=d?.78+n()*.58:.92+n()*.75,S=(x==="forest"?1.1:d?.82:.95)+n()*.55;r.position.set(m,b-.04,g),r.rotation.set((n()-.5)*.16,n()*Math.PI*2,(n()-.5)*.16),r.scale.set(w,S,w),r.updateMatrix(),i.setMatrixAt(h,r.matrix),x==="forest"?l.setHSL(.35+(n()-.5)*.04,.44,.34+n()*.11):x==="village"||x==="tree"?l.setHSL(.24+(n()-.5)*.04,.46,.42+n()*.12):x==="coast"?l.setHSL(.38+(n()-.5)*.05,.38,.4+n()*.11):l.setHSL(.24+(n()-.5)*.04,.44,.38+n()*.13),i.setColorAt(h,l),h++}return i.count=h,i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),{mesh:i,maxCount:h}}function Ta(a,t,e,s=48){const o=new pt(a),i=[],n=[],r=[],l=[],c=new p(0,1,0),h=new p,u=new p;let f=0,d=o.getPoint(0);for(let b=0;b<=s;b++){const v=b/s,x=o.getPoint(v);b>0&&(f+=x.distanceTo(d)),d=x,o.getTangent(v,h),u.crossVectors(h,c).normalize();const w=v*(t.length-1),S=t[Math.floor(w)],y=t[Math.min(t.length-1,Math.ceil(w))],P=B.lerp(S,y,w-Math.floor(w))*.5,M=x.clone().addScaledVector(u,-P),R=x.clone().addScaledVector(u,P);i.push(M.x,M.y,M.z,R.x,R.y,R.z),n.push(0,1,0,0,1,0);const k=f/10;if(r.push(0,k,1,k),b<s){const T=b*2,F=T+2;l.push(T,F,T+1,T+1,F,F+1)}}const m=new Gt;m.setAttribute("position",new At(i,3)),m.setAttribute("normal",new At(n,3)),m.setAttribute("uv",new At(r,2)),m.setIndex(l);const g=new A(m,e);return g.name="BraidedYarnStream",g}function eo(a,t,e,s){const o=new p(t.x-a.x,0,t.z-a.z).normalize(),i=new p(-o.z,0,o.x).normalize(),n=22,r=[],l=[],c=[],h=[];for(let d=0;d<=n;d++){const m=d/n,g=B.lerp(a.x,t.x,Math.pow(m,.7)),b=B.lerp(a.z,t.z,Math.pow(m,.7)),v=B.lerp(a.y,t.y,m*m*.78+m*.22),x=e*.5*(.85+.34*m),w=new p(g,v,b).addScaledVector(i,-x),S=new p(g,v,b).addScaledVector(i,x);if(r.push(w.x,w.y,w.z,S.x,S.y,S.z),l.push(o.x,.35,o.z,o.x,.35,o.z),c.push(0,m*2.2,1,m*2.2),d<n){const y=d*2,P=y+2;h.push(y,P,y+1,y+1,P,P+1)}}const u=new Gt;u.setAttribute("position",new At(r,3)),u.setAttribute("normal",new At(l,3)),u.setAttribute("uv",new At(c,2)),u.setIndex(h),u.computeVertexNormals();const f=new A(u,s);return f.name="YarnWaterfall",f}function ei(a,t,e){const s=new J;s.position.copy(t);const o=[],i=It(5511);for(let n=0;n<10;n++){const r=n/9*2-1,l=1.2+(1-Math.abs(r))*1+i()*.45,c=new A(rs(l,620+n*13,.62,16,12),a.cloudMat);c.position.set(r*e*.52+(i()-.5)*.9,.28+(1-Math.abs(r))*.55+i()*.35,(i()-.5)*2),c.userData.baseY=c.position.y,c.userData.phase=n*.85,s.add(c),o.push(c)}return{group:s,puffs:o}}function ka(a,t,e,s,o=0){const i=new as(e,s,8,8);i.rotateX(-Math.PI/2);const n=new A(i,a.valleyMistMat);return n.position.copy(t),n.rotation.y=o,n.renderOrder=2,n}function si(a,t,e,s){const o=t.map(([w,S])=>new p(w,a.getHeightAt(w,S)+.08,S)),i=new pt(o),n=Math.max(24,t.length*10),r=[],l=[],c=[],h=[],u=new p(0,1,0),f=new p,d=new p,m=new p;let g=0,b=i.getPoint(0);for(let w=0;w<=n;w++){const S=w/n,y=i.getPoint(S);w>0&&(g+=y.distanceTo(b)),b=y,i.getTangent(S,f),d.crossVectors(f,u).normalize();const P=y.x-d.x*e*.5,M=y.z-d.z*e*.5,R=y.x+d.x*e*.5,k=y.z+d.z*e*.5,T=a.getHeightAt(P,M)+.08,F=a.getHeightAt(R,k)+.08;if(r.push(P,T,M,R,F,k),a.getNormalAt(P,M,m),l.push(m.x,m.y,m.z),a.getNormalAt(R,k,m),l.push(m.x,m.y,m.z),c.push(0,g/4,1,g/4),w<n){const D=w*2,L=D+2;h.push(D,L,D+1,D+1,L,L+1)}}const v=new Gt;v.setAttribute("position",new At(r,3)),v.setAttribute("normal",new At(l,3)),v.setAttribute("uv",new At(c,2)),v.setIndex(h);const x=new A(v,s);return x.receiveShadow=!0,x.name="WovenPathRunner",x}function Aa(a){const t=new J;t.name="WoolSkyElements";const e=[[16,48,-112,16],[-64,30,12,11],[98,28,-4,11],[4,26,76,13]],s=new p(48,66,-210).normalize(),o=new p(0,1,0),i=new _e().setFromUnitVectors(o,s);for(const[u,f,d,m]of e){const g=new A(new dt(m*.5,m*1.2,90,16,1,!0),a.godRayMat);g.position.set(u,f,d),g.quaternion.copy(i),t.add(g)}const n=It(8899),r=720,l=new Float32Array(r*3);for(let u=0;u<r;u++)l[u*3]=(n()*2-1)*130,l[u*3+1]=4.5+n()*34,l[u*3+2]=(n()*2-1)*130;const c=new Gt;c.setAttribute("position",new St(l,3));const h=new qs(c,a.lintMat);return h.name="FloatingWoolLint",t.add(h),{skyGroup:t,clouds:[],sunOrb:null,lintPoints:h}}function Po(a){return 1+2.70158*Math.pow(a-1,3)+1.70158*Math.pow(a-1,2)}function $t(a,t,e,s={}){const i={box:new ls(new p(t.x-e.x,t.y-e.y,t.z-e.z),new p(t.x+e.x,t.y+e.y,t.z+e.z)),active:s.active??!0,id:s.id,climbable:s.climbable??!1,walkable:s.walkable??!1,surface:s.surface??"wool"};return a.push(i),i}function vs(a,t,e,s){const o=new J;o.name=`Bridge_${s.id}`,a.add(o);const i=s.end.clone().sub(s.start),n=i.length(),r=new p(i.x,0,i.z).normalize(),l=Math.atan2(r.x,r.z),c=new p(r.z,0,-r.x).normalize();for(let w=0;w<2;w++){const S=w===0?s.start:s.end,y=w===0?1:-1,P=new A(new kt(s.width+.8,2.6,1.5),t.cliffCable);P.position.copy(S).addScaledVector(r,-y*.45),P.position.y-=1.18,P.rotation.y=l,P.receiveShadow=!0,P.castShadow=!0,o.add(P);const M=new A(new kt(s.width+.15,.28,.95),t.bridgePlank);M.position.copy(S).addScaledVector(r,-y*.15),M.rotation.y=l,M.receiveShadow=!0,o.add(M);for(const R of[-1,1]){const k=new A(new dt(.18,.24,2.7,10),t.barkVillage);k.position.copy(S).addScaledVector(c,R*(s.width*.5+.16)),k.position.y+=.28,k.castShadow=!0,k.receiveShadow=!0,o.add(k);const T=new A(new dt(.24,.24,.12,14),t.goldButton);if(T.position.copy(k.position),T.position.y+=1.38,o.add(T),!s.showGuideCables){const F=new pt([k.position.clone().add(new p(0,.85,0)),k.position.clone().addScaledVector(r,y*.8).add(new p(0,.45,0)),k.position.clone().addScaledVector(r,y*1.2).add(new p(0,-.3,0))]),D=new A(new zt(F,8,.06,6,!1),t.bridgeRope);o.add(D)}}}if(s.showGuideCables)for(const w of[-1,1]){const S=[];for(let P=0;P<=16;P++){const M=P/16,R=s.start.clone().lerp(s.end,M);R.addScaledVector(c,w*(s.width*.5+.15)),R.y+=1.25+Math.sin(M*Math.PI)*(s.archLift*1.08),S.push(R)}const y=new A(new zt(new pt(S),30,.08,8,!1),t.bridgeRopeNatural);y.castShadow=!0,o.add(y)}const h=[],u=[],f=n/s.plankCount*.82,d=[],m=[];for(let w=0;w<s.plankCount;w++){const S=(w+.5)/s.plankCount,y=s.start.clone().lerp(s.end,S);y.y+=Math.sin(S*Math.PI)*s.archLift;const P=new A(new kt(s.width,.24,f),t.bridgePlank);P.position.copy(y),P.rotation.y=l,P.castShadow=!0,P.receiveShadow=!0;const M=!!(s.showGuideCables&&(w===0||w===s.plankCount-1));if(P.userData.isStarter=M,P.scale.setScalar(M?1:.001),P.visible=M,o.add(P),h.push(P),w%2===0)for(const k of[-1,1]){const T=new A(new dt(.048,.048,1.22,7),t.bridgeRopeNatural);T.position.copy(y).addScaledVector(c,k*(s.width*.5+.14)),T.position.y+=1.22*.5,T.visible=M,T.scale.setScalar(M?1:.001),T.userData.isStarter=M,o.add(T),u.push(T)}(w%2===0||w===s.plankCount-1)&&d.push(y.clone().add(new p(0,.35,0)))}const g=[];for(const w of[-1,1])for(const S of[1.24,.62]){const y=[];for(let M=0;M<=16;M++){const R=M/16,k=s.start.clone().lerp(s.end,R);k.addScaledVector(c,w*(s.width*.5+.14)),k.y+=S+Math.sin(R*Math.PI)*s.archLift,y.push(k)}const P=new A(new zt(new pt(y),30,S>1?.095:.055,8,!1),S>1?t.bridgeRope:t.whipStitch);P.castShadow=!0,P.visible=!1,P.scale.setScalar(.001),o.add(P),g.push(P)}const b=7;for(let w=0;w<b;w++){const S=w/b,y=(w+1)/b,P=(S+y)*.5,M=s.start.clone().lerp(s.end,S),R=s.start.clone().lerp(s.end,y),k=s.start.clone().lerp(s.end,P);k.y+=Math.sin(P*Math.PI)*s.archLift;const T=Math.min(M.x,R.x)-s.width*.58,F=Math.max(M.x,R.x)+s.width*.58,D=Math.min(M.z,R.z)-s.width*.58,L=Math.max(M.z,R.z)+s.width*.58,G={box:new ls(new p(T,k.y-.55,D),new p(F,k.y+.16,L)),active:!1,id:`${s.id}_col_${w}`,walkable:!0,surface:"wood"};e.push(G),m.push(G)}const v=s.start.clone().lerp(s.end,.5);v.y+=s.archLift*.5;const x={id:s.id,type:"bridge",label:s.label,biome:s.biome,position:v,radius:s.radius??n*.5+5.6,anchorPoints:d,restored:!1,progress:0,colliderBoxes:m.map(w=>w.box),worldColliders:m,onProgress:w=>{const S=Math.max(0,Math.min(1,w)),y=h.length;for(let M=0;M<y;M++){if(h[M].userData.isStarter){h[M].visible=!0,h[M].scale.setScalar(1);continue}const R=M/y*.82,k=Math.max(0,Math.min(1,(S-R)/.22));if(k>.01){h[M].visible=!0;const T=Po(k);h[M].scale.set(T,Math.min(1,k*1.4),T)}else h[M].visible=!1}const P=Math.max(0,Math.min(1,(S-.22)/.72));for(const M of g)M.visible=P>.02,M.scale.setScalar(Math.max(.01,P));for(let M=0;M<u.length;M++){if(u[M].userData.isStarter){u[M].visible=!0,u[M].scale.setScalar(1);continue}const R=M/Math.max(1,u.length)*.72+.14,k=Math.max(0,Math.min(1,(S-R)/.22));u[M].visible=k>.02,u[M].scale.set(1,Math.max(.01,k),1)}},onComplete:()=>{x.onProgress?.(1);for(const w of m)w.active=!0}};return x}function oi(a,t,e,s,o=!1){const i=new J;i.name=`Stairs_${s.id}`,a.add(i);const n=s.end.clone().sub(s.start),r=new p(n.x,0,n.z).normalize(),l=Math.atan2(r.x,r.z),c=Math.hypot(n.x,n.z),h=[],u=[],f=[];for(let g=0;g<s.stepCount;g++){const b=(g+.5)/s.stepCount,v=s.start.clone().lerp(s.end,b);let x;if(o){const M=Vi(t,1.4,s.width*.54,g%2===0?t.mushroomCapTeal:t.mushroomCapAmber,500+g*17);M.position.set(v.x,v.y-1.55,v.z),x=M}else{const M=c/s.stepCount*1.18,R=new A(new kt(s.width,.52,M),t.bridgePlank);R.position.copy(v),R.rotation.y=l,R.castShadow=!0,R.receiveShadow=!0,x=R}x.visible=!1,x.scale.setScalar(.001),i.add(x),h.push(x),(g%2===0||g===s.stepCount-1)&&u.push(v.clone().add(new p(0,.4,0)));const w=s.width*.55,S=Math.max(.95,c/s.stepCount*.72),P={box:new ls(new p(v.x-w,v.y-.55,v.z-S),new p(v.x+w,v.y+.28,v.z+S)),active:!1,id:`${s.id}_step_${g}`,walkable:!0,surface:o?"wool":"wood"};e.push(P),f.push(P)}const d=new A(new dt(.18,.24,1.9,8),t.barkVillage);d.position.copy(s.start).add(new p(s.width*.55,.7,0)),i.add(d);const m={id:s.id,type:"stairs",label:s.label,biome:s.biome,position:s.start.clone().lerp(s.end,.5),radius:s.radius??c*.5+5,anchorPoints:u,restored:!1,progress:0,colliderBoxes:f.map(g=>g.box),worldColliders:f,onProgress:g=>{const b=Math.max(0,Math.min(1,g));for(let v=0;v<h.length;v++){const x=v/h.length*.78,w=Math.max(0,Math.min(1,(b-x)/.26));w>.01?(h[v].visible=!0,h[v].scale.setScalar(Po(w))):h[v].visible=!1}},onComplete:()=>{m.onProgress?.(1);for(const g of f)g.active=!0}};return m}function so(a,t,e,s){const o=new J;o.position.copy(s.position),o.rotation.y=s.yaw,a.add(o);const i=It(s.position.x*13+s.position.z*29),n=[];for(let u=0;u<11;u++){const f=.65+i()*.55,d=u%3===0?t.yarnStrapCrimson:t.tangleYarn,m=new A(new vn(f*.75,.14+i()*.06,28,7,2,3),d);m.position.set((i()-.5)*(s.width*.72),.7+i()*(s.height*.68),(i()-.5)*.9),m.rotation.set(i()*Math.PI,i()*Math.PI,i()*Math.PI),m.castShadow=!0,m.receiveShadow=!0,m.userData.basePos=m.position.clone(),o.add(m),n.push(m)}const r=Math.abs(Math.cos(s.yaw))*(s.width*.52)+Math.abs(Math.sin(s.yaw))*1.1,l=Math.abs(Math.sin(s.yaw))*(s.width*.52)+Math.abs(Math.cos(s.yaw))*1.1,c=$t(e,new p(s.position.x,s.position.y+s.height*.5,s.position.z),new p(r,s.height*.55,l),{active:!0,id:s.id,surface:"wool"}),h={id:s.id,label:s.label,biome:s.biome,position:s.position.clone().add(new p(0,1.4,0)),radius:6.2,unraveled:!1,progress:0,colliderBox:c.box,worldCollider:c,meshGroup:o,onProgress:u=>{const f=Math.max(0,Math.min(1,u)),d=1-f;for(let m=0;m<n.length;m++){const g=n[m],b=g.userData.basePos;g.rotation.y+=.14,g.rotation.x+=.09,g.position.y=b.y+f*(1.2+m%3*.6);const v=Math.max(.001,d*d);g.scale.setScalar(v)}o.visible=f<.99},onComplete:()=>{h.unraveled=!0,h.progress=1,c.active=!1,o.visible=!1}};return h}function oo(a,t,e,s,o,i,n,r){const l=t.getHeightAt(o,i),c=t.getNormalAt(o,i,new p),h=new J;h.position.set(o,l+.12,i);const u=new _e().setFromUnitVectors(new p(0,0,1),c);h.quaternion.copy(u),a.add(h);const f=new A(new kt(n,r,.24),e.climbMat);f.castShadow=!0,f.receiveShadow=!0,h.add(f);for(const g of[-n*.49,n*.49]){const b=new A(new dt(.11,.11,r+.1,8),e.whipStitch);b.position.set(g,0,.08),h.add(b)}const d=Math.max(5,Math.floor(r/1.05));for(let g=0;g<d;g++){const b=-r*.43+g/(d-1)*r*.86,v=new A(new dt(.085,.085,n-.15,8),e.whipStitch);v.rotation.z=Math.PI/2,v.position.set(0,b,.15),h.add(v)}for(const g of[-n*.42,n*.42])for(const b of[-r*.44,r*.44]){const v=new A(new dt(.28,.28,.14,14),e.goldButton);v.rotation.x=Math.PI/2,v.position.set(g,b,.18),h.add(v)}h.updateMatrixWorld(!0);const m=new ls().setFromObject(f);m.expandByScalar(.35),s.push({box:m,active:!0,climbable:!0,walkable:!0,surface:"wool"})}function Fa(a,t){const e=new J;e.name="TheLastThreadWorld",a.add(e);const s=pa(t),o=new da,i=o.buildMesh(s.terrain);e.add(i);const n=o.buildAlpineHorizonRing(s.alpineRangeMat);e.add(n);const r=[],l=[],c=[],h=[],u=[],f=[],d=[],m=[],g=[],b=[],v=[],x=[],w=[],S=[],y=(E,z)=>o.getHeightAt(E,z),P=new p(0,y(0,98.5)+.15,98.5),M=new p(0,y(0,-102),-102),R=new p(0,y(0,-86),-86),k=new p(104,13,-10);d.push({x:0,z:98.5,r:1.5}),d.push({x:0,z:-86,r:6}),d.push({x:0,z:-102,r:12}),e.add(si(o,[[-5,68],[-1,59],[0,44],[0,26],[0,20]],2.5,s.pathRunner)),e.add(si(o,[[0,-73],[0,-82],[0,-86]],3,s.pathRunner));const T=eo(new p(-12.5,11.4,73.2),new p(-8.8,ns-.35,79.4),5.4,s.waterFallAlwaysMat);e.add(T);const F=ei(s,new p(-8.8,ns+.15,79.6),6.4);e.add(F.group),x.push(...F.puffs);const D=eo(new p(113,29,-16),new p(101.5,ae-.35,-3.5),10.4,s.waterFallMat);e.add(D);const L=eo(new p(117.5,25.5,-10.5),new p(107.5,ae-.3,-1),4.2,s.waterFallMat);e.add(L);const H=ei(s,new p(102.5,ae+.1,-3.2),11.5);e.add(H.group),x.push(...H.puffs);const G=new as(78,86,28,28);G.rotateX(-Math.PI/2);const j=G.attributes.uv;for(let E=0;E<j.count;E++)j.setXY(E,.1+j.getX(E)*.8,j.getY(E)*5.2);const W=new A(G,s.waterRiverMat);W.position.set(84,ae,20),W.name="AzureLagoonWater",e.add(W);const _=[],N=[];for(let E=68;E>=-68;E-=6){const z=E>52?B.lerp(50,o.getValleyStreamZ(E),(68-E)/16):o.getValleyStreamZ(E);_.push(new p(E,ns,z)),N.push(E>46?9.5:8.8)}e.add(Ta(_,N,s.waterRiverMat,56));const X=[[-10,4.4,79.2,30,18,.12],[2,5.2,79.5,34,18,-.06],[-4,6.8,78.6,28,15,.05],[18,5.6,80.5,28,16,-.14],[-26,5.8,77.5,28,16,.16],[-26,13,-18,48,26,.18],[28,13.4,-16,48,26,-.15],[0,10.8,-42,40,20,0],[-54,6,16,22,36,.08],[-52,22.5,-112,74,34,.2],[54,23,-110,74,34,-.2],[82,20.5,-62,60,30,-.3],[-82,21,-58,60,30,.28],[102,5,-2,24,18,.4]];for(let E=0;E<X.length;E++){const[z,Z,U,K,ct,ht]=X[E],Pt=ka(s,new p(z,Z,U),K,ct,ht);e.add(Pt),w.push({mesh:Pt,baseX:z,baseY:Z,phase:E*1.37})}const I=[[64,10],[87,30],[76,39]];for(let E=0;E<I.length;E++){const[z,Z]=I[E],U=new J;U.position.set(z,ae+.08,Z);const K=new A(new kt(2.6,.22,1.8),s.bridgePlank);K.castShadow=!0,K.receiveShadow=!0,U.add(K);const ct=new A(new dt(.06,.07,1.6,6),s.barkVillage);ct.position.set(0,.85,0),U.add(ct);const ht=new A(new Ys(.28,.72,3),s.canopyCrimson);ht.rotation.z=-Math.PI/2,ht.position.set(.38,1.4,0),U.add(ht),e.add(U),v.push({mesh:U,baseY:ae+.08,phase:E*1.9})}const q=fa(s,new p(-12.2,y(-12.2,95)-.3,95));e.add(q);const et=It(1997),at=[[-4.8,95.2,1.05],[3.8,96.4,1.1],[5.8,94,1.2],[-6.6,93.4,1.15],[4.6,100.6,1.1],[-5.8,100.2,1.15],[7.8,97.6,1.25],[-8.4,97.2,1.2]];for(let E=0;E<at.length;E++){const[z,Z,U]=at[E],K=va(s,U,3e3+E*17,!0,!0);K.position.set(z,y(z,Z)-.12,Z),K.rotation.y=et()*Math.PI*2,e.add(K)}const mt=[[-2.8,96.6,.45],[2.1,96.2,.48],[3.1,98,.52],[-3.8,97.8,.5],[1.8,94.6,.44],[-2.4,94.2,.46],[4.4,95.4,.52],[-4.8,94.8,.5],[2.6,100.2,.48],[-3,100.5,.46],[5.6,98.8,.54],[-5.6,98.4,.52],[.9,99.8,.4],[3.8,93.2,.46],[-4.2,92.8,.48]];for(let E=0;E<mt.length;E++){const[z,Z,U]=mt[E],K=Jo(s,3400+E*23,U,!0);K.position.set(z,y(z,Z)-.02,Z),K.rotation.y=et()*Math.PI*2,e.add(K)}const xt=[[1.4,98.8,"daisy"],[1.75,98.4,"marigold"],[2.2,97.5,"daisy"],[2.5,97.9,"marigold"],[2.9,96.9,"daisy"],[1.55,96.3,"marigold"],[.85,97.2,"daisy"],[-1.4,97.8,"daisy"],[-1.85,97.4,"marigold"],[-2.5,98.6,"daisy"],[-2.9,98.1,"marigold"],[-.95,99.6,"daisy"],[1.9,99.9,"marigold"],[2.3,100.3,"daisy"],[3.4,99.1,"marigold"],[3.7,98.5,"daisy"],[-3.4,96.5,"daisy"],[-3.8,96.9,"marigold"],[4.1,96.1,"marigold"],[4.4,95.7,"daisy"],[-1.6,95.4,"daisy"],[-2.1,95,"marigold"],[1.2,95.1,"daisy"],[1.6,94.7,"marigold"],[3.2,94.3,"daisy"],[-3.1,94,"marigold"],[5,97.3,"daisy"],[-4.9,97.6,"marigold"],[.4,100.6,"marigold"],[-.3,100.9,"daisy"],[2.8,93.4,"marigold"],[-2.6,93.2,"daisy"]];for(let E=0;E<xt.length;E++){const[z,Z,U]=xt[E],K=ti(s,new p(z,y(z,Z),Z),3800+E*19,U,!0);e.add(K.group),b.push(K)}l.push(vs(e,s,r,{id:"valley_bridge",label:"Broken Valley Bridge",biome:"valley",start:new p(5.2,y(5.2,87.2)+.15,87.2),end:new p(-6.8,y(-6.8,70.2)+.15,70.2),width:3.3,archLift:-1.45,plankCount:18,radius:15,showGuideCables:!0}));const yt=new p(-1,y(-1,59),59),Q=gs(s,"red",yt);e.add(Q.group),d.push({x:yt.x,z:yt.z,r:5.5}),$t(r,yt.clone().add(new p(0,.2,0)),new p(2.8,.45,2.8),{active:!0,walkable:!0,surface:"wool"}),g.push({mesh:Q.spoolMesh,baseY:2.45,phase:.4}),l.push({id:"shrine_red",type:"shrine",label:"Red Thread Shrine",biome:"valley",position:yt.clone().add(new p(0,1.2,0)),radius:6.2,anchorPoints:[yt.clone().add(new p(-2.1,2.2,2.1)),yt.clone().add(new p(2.1,2.2,2.1)),yt.clone().add(new p(0,3.6,0))],restored:!1,progress:0,colorChannel:"red",onProgress:Q.onProgress,onComplete:()=>Q.onProgress(1)});for(const[E,z,Z]of[[-5.6,64,.15],[3.8,64,Math.PI-.15],[-4.4,48,.2],[4.4,48,Math.PI-.2]]){const U=Js(s,3.6);U.position.set(E,y(E,z),z),U.rotation.y=Z,e.add(U)}const tt=to(s,7,5.6);tt.position.set(-34,y(-34,15),15),tt.rotation.y=Math.PI/2,e.add(tt),l.push(vs(e,s,r,{id:"forest_root_bridge",label:"Emerald Root Bridge",biome:"forest",start:new p(-46.5,y(-46.5,18)+.15,18),end:new p(-61.5,y(-61.5,18)+.15,18),width:3.5,archLift:-.65,plankCount:13,radius:12.6})),l.push(oi(e,s,r,{id:"forest_mushroom_stairs",label:"Mushroom Cap Steps",biome:"forest",start:new p(-79,y(-79,21)+.2,21),end:new p(-90,y(-90,31)+.3,31),width:3.1,stepCount:7,radius:12},!0));const it=new p(-76,y(-76,12),12),lt=gs(s,"green",it);e.add(lt.group),d.push({x:it.x,z:it.z,r:6.2}),$t(r,it.clone().add(new p(0,.2,0)),new p(2.8,.45,2.8),{active:!0,walkable:!0,surface:"wool"}),g.push({mesh:lt.spoolMesh,baseY:2.45,phase:1.6}),l.push({id:"shrine_green",type:"shrine",label:"Green Thread Shrine",biome:"forest",position:it.clone().add(new p(0,1.2,0)),radius:6.5,anchorPoints:[it.clone().add(new p(-2.1,2.2,2.1)),it.clone().add(new p(2.1,2.2,-2.1)),it.clone().add(new p(0,3.8,0))],restored:!1,progress:0,colorChannel:"green",onProgress:lt.onProgress,onComplete:()=>lt.onProgress(1)});for(let E=0;E<10;E++){const z=E/10*Math.PI*2+.3,Z=-76+Math.cos(z)*8.5,U=12+Math.sin(z)*8.5,K=Jo(s,4100+E*19,.65,!1);K.position.set(Z,y(Z,U),U),K.rotation.y=z,e.add(K)}const ft=[[-68,28,2.1,2.1,0],[-73,33,3,2.3,1],[-81,36,3.4,2.4,2],[-86,8,2.4,2,0],[-92,16,2.9,2.2,1],[-64,4,1.8,1.7,2],[-83,-6,2.5,2.1,0]],Rt=[s.mushroomCapRed,s.mushroomCapTeal,s.mushroomCapAmber];for(let E=0;E<ft.length;E++){const[z,Z,U,K,ct]=ft[E],ht=y(z,Z),Pt=Vi(s,U,K,Rt[ct],110+E*23);Pt.position.set(z,ht,Z),e.add(Pt),d.push({x:z,z:Z,r:K*.85}),$t(r,new p(z,ht+U+K*.24,Z),new p(K*.82,.35,K*.82),{active:!0,walkable:!0,surface:"wool"})}h.push(so(e,s,r,{id:"unravel_forest_bramble",label:"Tangled Bramble Yarn",biome:"forest",position:new p(-64,y(-64,-7),-7),yaw:.2,width:5.8,height:3.8}));const gt=to(s,7,5.6);gt.position.set(36,y(36,18),18),gt.rotation.y=Math.PI/2,e.add(gt),l.push(vs(e,s,r,{id:"coast_suspension_bridge",label:"Azure Suspension Bridge",biome:"coast",start:new p(48,Math.max(y(48,20)+.25,ae+.75),20),end:new p(69.5,Math.max(y(69.5,19)+.25,ae+.75),19),width:3.6,archLift:-.75,plankCount:16,radius:16,showGuideCables:!0}));const Et=new p(78,y(78,18),18),Vt=gs(s,"blue",Et);e.add(Vt.group),d.push({x:Et.x,z:Et.z,r:5.8}),$t(r,Et.clone().add(new p(0,.2,0)),new p(2.8,.45,2.8),{active:!0,walkable:!0,surface:"wool"}),g.push({mesh:Vt.spoolMesh,baseY:2.45,phase:2.9}),l.push({id:"shrine_blue",type:"shrine",label:"Blue Thread Shrine",biome:"coast",position:Et.clone().add(new p(0,1.2,0)),radius:6.5,anchorPoints:[Et.clone().add(new p(-2.1,2.2,2.1)),Et.clone().add(new p(2.1,2.2,-2.1)),Et.clone().add(new p(0,3.8,0))],restored:!1,progress:0,colorChannel:"blue",onProgress:Vt.onProgress,onComplete:()=>Vt.onProgress(1)}),h.push(so(e,s,r,{id:"unravel_coast_driftwood",label:"Tangled Sea-Yarn Barrier",biome:"coast",position:new p(91,y(91,35),35),yaw:-.45,width:5.5,height:3.6}));const jt=new p(0,y(0,12),12),Me=gs(s,"yellow",jt);e.add(Me.group),d.push({x:jt.x,z:jt.z,r:9.5}),$t(r,jt.clone().add(new p(0,.2,0)),new p(2.8,.45,2.8),{active:!0,walkable:!0,surface:"wool"}),g.push({mesh:Me.spoolMesh,baseY:2.45,phase:4.1}),l.push({id:"shrine_yellow",type:"shrine",label:"Yellow Thread Shrine",biome:"village",position:jt.clone().add(new p(0,1.2,0)),radius:6.5,anchorPoints:[jt.clone().add(new p(-2.1,2.2,2.1)),jt.clone().add(new p(2.1,2.2,-2.1)),jt.clone().add(new p(0,3.8,0))],restored:!1,progress:0,colorChannel:"yellow",onProgress:Me.onProgress,onComplete:()=>Me.onProgress(1)});const ee=[{x:-18,z:24,yaw:.75,wall:s.cottageWallCream,roof:s.roofTerracotta},{x:18,z:24,yaw:-.75,wall:s.cottageWallOchre,roof:s.roofAmber},{x:-22,z:8,yaw:1.48,wall:s.cottageWallSage,roof:s.roofPlum,damaged:!0},{x:22,z:8,yaw:-1.48,wall:s.cottageWallCream,roof:s.roofTeal},{x:-15,z:-6,yaw:2.45,wall:s.cottageWallOchre,roof:s.roofTerracotta},{x:16,z:-6,yaw:-2.45,wall:s.cottageWallCream,roof:s.roofAmber}];for(let E=0;E<ee.length;E++){const z=ee[E],Z=y(z.x,z.z),U=wa(s,z.wall,z.roof,200+E*37);if(U.group.position.set(z.x,Z,z.z),U.group.rotation.y=z.yaw,e.add(U.group),m.push(...U.smokePuffs),d.push({x:z.x,z:z.z,r:5.4}),E<3){const K=new Xs("#ffba59",.25,18,1.8);K.position.set(z.x*.78,Z+2.8,z.z*.85),e.add(K),S.push(K)}if($t(r,new p(z.x,Z+2.4,z.z),new p(3.15,2.5,2.95),{active:!0,id:`cottage_${E}`,surface:"wood"}),z.damaged){U.porchGroup.scale.setScalar(.001),U.porchGroup.visible=!1;const K=new p(z.x+3.4,Z+1.2,z.z);l.push({id:"village_cottage_porch",type:"cottage",label:"Damaged Cottage Porch",biome:"village",position:K,radius:6.2,anchorPoints:[K.clone().add(new p(0,.2,-1.2)),K.clone().add(new p(0,1.9,0)),K.clone().add(new p(0,.2,1.2))],restored:!1,progress:0,onProgress:ct=>{const ht=Math.max(0,Math.min(1,ct));U.porchGroup.visible=ht>.02,U.porchGroup.scale.setScalar(Math.max(.01,Po(ht)))},onComplete:()=>{U.porchGroup.visible=!0,U.porchGroup.scale.setScalar(1)}})}}for(const[E,z,Z]of[[-8,22,.5],[8,22,-2.5],[-10,12,0],[10,12,Math.PI],[-8,2,-.5],[8,2,2.5]]){const U=Js(s,3.9);U.position.set(E,y(E,z),z),U.rotation.y=Z,e.add(U)}const se=[[-6.5,17.5,.65,0],[6.8,16,-.75,1],[-11.5,19.5,.9,2],[11.8,19.2,-.95,3],[-12.5,6.5,1.2,4],[12.8,7.2,-1.25,0],[-7.2,3.2,2.2,1],[7.4,2.8,-2.3,2],[4.4,15.2,-.55,3,!0]];let To=new p(4.4,y(4.4,15.2),15.2);for(let E=0;E<se.length;E++){const[z,Z,U,K,ct]=se[E],ht=new p(z,y(z,Z),Z),Pt=ya(s,ct?"villager_child_epilogue":`villager_${E+1}`,ht,U,E*.85,K,!!ct);e.add(Pt.mesh),f.push(Pt),ct&&(To=ht.clone())}const ko=to(s,8,6.2);ko.position.set(0,y(0,-18),-18),e.add(ko),l.push(vs(e,s,r,{id:"mountain_chasm_bridge",label:"Mountain Chasm Bridge",biome:"mountains",start:new p(0,y(0,-34.5)+.2,-34.5),end:new p(0,y(0,-49.5)+.2,-49.5),width:3.8,archLift:-.95,plankCount:15,radius:12.6,showGuideCables:!0})),l.push(oi(e,s,r,{id:"mountain_summit_stairs",label:"Great Tree Summit Stairs",biome:"mountains",start:new p(0,y(0,-59.5)+.2,-59.5),end:new p(0,y(0,-73.5)+.15,-73.5),width:4.4,stepCount:10,radius:12.5})),h.push(so(e,s,r,{id:"unravel_mountain_wall",label:"Unraveled Wool Wall",biome:"mountains",position:new p(-18,y(-18,-31),-31),yaw:.3,width:5.8,height:4})),oo(e,o,s,r,-21,-47,3.6,7),oo(e,o,s,r,21,-47,3.6,7),oo(e,o,s,r,16,-65,3.8,6.8);const Ze=Ca(s,M,R);e.add(Ze.group),$t(r,new p(M.x,M.y+8,M.z),new p(4.6,8.5,4.6),{active:!0,id:"great_tree_trunk",surface:"wood"});for(let E=0;E<6;E++){const z=E/6*Math.PI*2+.52,Z=M.x+Math.cos(z)*19.5,U=M.z+Math.sin(z)*19.5,K=Js(s,4.4);K.position.set(Z,y(Z,U),U),K.rotation.y=-z,e.add(K)}const _i=[["grapple_coast_1",64,11.4,25,67.5,30.5,"coast","Lagoon Button Anchor"],["grapple_coast_2",85,11.8,24,81.5,20.5,"coast","Island Button Anchor"],["grapple_coast_3",95,12.6,10,94.5,3.8,"coast","Waterfall Button Anchor"],["grapple_coast_4",99,14.5,-1,95,.5,"coast","Cascade Cliff Button"],["grapple_forest_1",-54,13.4,8,-48.5,7.5,"forest","Ravine Canopy Button"],["grapple_forest_2",-69,15.8,25,-73,27.5,"forest","Emerald Branch Button"],["grapple_forest_3",-84,16.4,6,-88,4.5,"forest","Glade Canopy Button"],["grapple_mtn_1",-12,20.5,-42,-17.5,-42.5,"mountains","West Chasm Button"],["grapple_mtn_2",12,20.5,-42,17.5,-42.5,"mountains","East Chasm Button"],["grapple_mtn_3",-16,24.4,-64,-22,-64.5,"mountains","West Crag Button"],["grapple_mtn_4",16,24.4,-64,22,-64.5,"mountains","East Crag Button"]];for(const[E,z,Z,U,K,ct,ht,Pt]of _i){const Mt=new p(z,Z,U),Nt=ba(s,Mt);e.add(Nt);const Qt=new p(K,y(K,ct),ct),le=Ma(s,Mt,Qt);e.add(le),c.push({id:E,position:Mt,maxRange:23.5,biome:ht,label:Pt})}const Ni=[["skein_valley_overlook",22,1.35,91,"valley"],["skein_valley_stream",-25,1.35,72,"valley"],["skein_forest_glade",-65,1.35,31,"forest"],["skein_forest_mushroom",-92,1.5,32,"forest"],["skein_forest_secret",-66,1.35,-14,"forest"],["skein_coast_island",68,1.35,32,"coast"],["skein_coast_cove",96,1.35,41,"coast"],["skein_coast_waterfall",94,1.4,2,"coast"],["skein_village_garden",23,1.35,-10,"village"],["skein_mountain_shortcut",-22,1.35,-39,"mountains"],["skein_mountain_crag",21,1.4,-52,"mountains"],["skein_tree_sanctuary",0,1.5,-118,"tree"]];for(const[E,z,Z,U,K]of Ni){const ct=new p(z,y(z,U)+Z,U),ht=Sa(s,ct);ht.userData.baseY=ct.y,e.add(ht),u.push({id:E,position:ct,biome:K,collected:!1,mesh:ht})}const $e=[],cs=It(6123),Ao=[[-14.5,91.5,13,"dark"],[-18.8,86.2,14.5,"dark"],[-23.5,95.5,13.8,"dark"],[-16.8,102.5,12.2,"dark"],[-27.5,88,15,"dark"],[-21,78.5,12.8,"dark"],[-16.5,67.5,11.2,"dark"],[-22,64,12.4,"mid"],[-28,58,13.2,"dark"],[-15.5,53.5,10.6,"mid"],[14,73,10.2,"mid"],[20.5,69.5,11.5,"teal"],[28.5,65,12.2,"mid"],[17.5,91,10.8,"mid"],[24.5,87.5,12,"dark"],[32.5,80,11.8,"teal"],[-29.5,42,11.8,"mid"],[-22.5,38,10.6,"dark"],[28,40,11.2,"mid"],[35,48,12.4,"teal"],[-34,-24,12.2,"dark"],[34,-22,11.8,"mid"],[-28,-78,12.6,"teal"],[28,-76,12.4,"teal"],[-34,-96,13,"teal"],[34,-94,12.8,"teal"]],Fo=[...d,{x:0,z:96,r:12.5},{x:0,z:79,r:14},{x:-1,z:59,r:12},{x:0,z:14,r:28},{x:-76,z:12,r:11},{x:78,z:18,r:12},{x:0,z:-42,r:15},{x:0,z:-66,r:15},{x:0,z:-98,r:24}];for(let E=0;E<Ao.length;E++){const[z,Z,U,K]=Ao[E],ct=y(z,Z);$e.push({x:z,y:ct,z:Z,height:U,seed:900+E*29,tone:K}),d.push({x:z,z:Z,r:U*.12}),$t(r,new p(z,ct+U*.25,Z),new p(U*.065,U*.28,U*.065),{active:!0,surface:"wood"})}const Ui=[[-72,16,44,48,56,"dark"],[-46,72,32,26,26,"dark"],[54,72,30,26,20,"mid"],[68,42,34,24,18,"teal"],[-72,-62,42,42,28,"teal"],[72,-62,42,42,28,"teal"]];let Hi=2100;for(const[E,z,Z,U,K,ct]of Ui){let ht=0,Pt=0;for(;ht<K&&Pt<K*8;){Pt++;const Mt=E+(cs()*2-1)*Z,Nt=z+(cs()*2-1)*U;if(Math.abs(Mt)>132||Math.abs(Nt)>132||o.isWaterAt(Mt,Nt)||o.getPathWeight(Mt,Nt)>.24)continue;const Qt=y(Mt,Nt);if(Qt<o.getWaterSurfaceY(Mt)+1.1)continue;let le=!1;for(let oe=0;oe<Fo.length;oe++){const st=Fo[oe];if((Mt-st.x)**2+(Nt-st.z)**2<st.r*st.r){le=!0;break}}if(le)continue;for(let oe=0;oe<$e.length;oe++){const st=$e[oe];if((Mt-st.x)**2+(Nt-st.z)**2<24){le=!0;break}}if(le)continue;const ce=9.2+cs()*6.2,us=cs()<.7?ct:ct==="dark"?"mid":"teal";$e.push({x:Mt,y:Qt,z:Nt,height:ce,seed:Hi++,tone:us}),ht<18&&$t(r,new p(Mt,Qt+ce*.25,Nt),new p(ce*.06,ce*.28,ce*.06),{active:!0,surface:"wood"}),ht++}}e.add(ma(s,$e));const Ro=[[-27,31,9,"#e09826"],[28,30,9.2,"#d45e20"],[-29,-4,9.5,"#bd3624"],[29,-3,9.4,"#e5a32a"],[-26,17,8.6,"#d96e22"],[27,16,8.8,"#c23a26"],[-19,48,8.6,"#e29d28"],[19,52,8.8,"#d45f20"],[-28,-22,9.8,"#e09624"],[28,-22,9.6,"#d45b20"],[-24,-112,10.5,"#e6a42b"],[24,-112,10.8,"#d96220"]];for(let E=0;E<Ro.length;E++){const[z,Z,U,K]=Ro[E],ct=y(z,Z),ht=ga(s,1900+E*37,U,K,s.barkVillage);ht.position.set(z,ct,Z),ht.rotation.y=E*2.1%(Math.PI*2),e.add(ht),d.push({x:z,z:Z,r:U*.14}),$t(r,new p(z,ct+U*.28,Z),new p(U*.075,U*.3,U*.075),{active:!0,surface:"wood"})}const Do=[[3.5,96.2,.55,!1],[-4.2,95.8,.62,!1],[6.2,93.2,.9,!1],[-10.5,86,1.8,!0],[11.2,85.5,1.75,!0],[-14.5,73,2,!0],[14.2,72,1.9,!0],[-42,24,2.1,!0],[-59,10,2.3,!0],[-82,17,1.8,!1],[54,28,2,!1],[66,35,1.8,!1],[84,12,2,!0],[98,6,2.4,!0],[102,26,2.2,!1],[-12,-26,2.1,!0],[13,-27,2.2,!0],[-15,-52,2.3,!0],[16,-54,2.2,!0],[-18,-88,2.2,!0],[18,-88,2.1,!0]];for(let E=0;E<Do.length;E++){const[z,Z,U,K]=Do[E],ct=y(z,Z),ht=Gi(s,U,1400+E*19,K);ht.position.set(z,ct,Z),e.add(ht),d.push({x:z,z:Z,r:U*1.05}),U>1.2&&$t(r,new p(z,ct+U*.4,Z),new p(U*.78,U*.5,U*.78),{active:!0,walkable:!0,surface:"wool"})}const Lo=It(7777),Oi=[[-1,59,16,16],[-76,12,26,28],[-58,28,18,14],[0,14,24,18],[62,34,16,10],[0,-96,18,12]];let Yi=0;for(const[E,z,Z,U]of Oi)for(let K=0;K<U;K++){const ct=Lo()*Math.PI*2,ht=2.5+Lo()*Z,Pt=E+Math.cos(ct)*ht,Mt=z+Math.sin(ct)*ht;if(o.isWaterAt(Pt,Mt)||o.getPathWeight(Pt,Mt)>.35)continue;const Nt=y(Pt,Mt),Qt=ti(s,new p(Pt,Nt,Mt),3100+Yi++);e.add(Qt.group),b.push(Qt)}const hs=Pa(o,s,d,24e3);e.add(hs.mesh);const Xi=Aa(s);e.add(Xi.skyGroup);let zo=-1;return{root:e,terrain:o,palette:s,colliders:r,stitchables:l,grapplePoints:c,unravelPuzzles:h,skeins:u,villagers:f,greatTree:Ze,greatTreePosition:M,finaleAltarPosition:R,spawnPosition:P,waterfallPosition:k,epilogueVillagerPosition:To,update:(E,z,Z,U,K,ct=1)=>{const ht=Zs[K],Pt=B.clamp(ct,.3,1.35),Mt=Math.min(hs.maxCount,Math.max(1200,Math.floor(hs.maxCount*ht.grassRatio*Math.min(1,Pt))));Mt!==zo&&(hs.mesh.count=Mt,zo=Mt);for(let st=0;st<w.length;st++){const Y=w[st];Y.mesh.position.x=Y.baseX+Math.sin(z*.16+Y.phase)*3,Y.mesh.position.y=Y.baseY+Math.cos(z*.22+Y.phase)*.35}for(let st=0;st<m.length;st++){const Y=m[st],Tt=Y.userData.phase||0,ie=Y.userData.baseY||Y.position.y,qt=(z*.55+Tt)%3;Y.position.y=ie+qt*.45;const Fe=.75+Math.sin(qt/3*Math.PI)*.45;Y.scale.setScalar(Fe)}const Nt=B.clamp(U.radii.yellow/45,0,1);for(let st=0;st<S.length;st++){const Y=.94+.06*Math.sin(z*3.1+st*2.3);S[st].intensity=(.35+Nt*2.4)*Y}const Qt=U.origins.green,le=U.radii.green;for(let st=0;st<b.length;st++){const Y=b[st];let Tt=Y.alwaysOpen?.95:0;if(le>.2){const Fe=Math.hypot(Y.worldPos.x-Qt.x,Y.worldPos.z-Qt.z);Tt=Math.max(Tt,B.clamp((le-Fe+4)/8,0,1))}const ie=B.lerp(.34,1.12,Tt)*Y.baseScale,qt=Y.blossom.scale.x;Y.blossom.scale.setScalar(qt+(ie-qt)*Math.min(1,E*4.5)),Y.group.rotation.z=Math.sin(z*1.4+Y.phase)*.055}for(let st=0;st<g.length;st++){const Y=g[st];Y.mesh.rotation.y=z*.75+Y.phase,Y.mesh.position.y=Y.baseY+Math.sin(z*1.6+Y.phase)*.18}for(let st=0;st<u.length;st++){const Y=u[st];if(Y.collected){Y.mesh.visible=!1;continue}Y.mesh.visible=!0,Y.mesh.rotation.y=z*1.35+st*.7,Y.mesh.rotation.z=Math.sin(z*1.9+st)*.14;const Tt=Y.mesh.userData.baseY??Y.position.y;Y.mesh.position.y=Tt+Math.sin(z*2.1+st*1.1)*.22}for(let st=0;st<Ze.hangingRibbons.length;st++){const Y=Ze.hangingRibbons[st],Tt=Y.userData.phase||0;Y.rotation.z=Math.sin(z*.9+Tt)*.09,Y.rotation.x=Math.cos(z*.7+Tt)*.06}Ze.altarSocket.rotation.y=z*.65;const ce=U.radii.blue>12?1:.25;for(let st=0;st<v.length;st++){const Y=v[st];Y.mesh.position.y=Y.baseY+Math.sin(z*1.5+Y.phase)*.11*ce,Y.mesh.rotation.z=Math.sin(z*1.1+Y.phase)*.045*ce}for(let st=0;st<x.length;st++){const Y=x[st],Tt=Y.userData.phase||0,ie=Y.userData.baseY||.4;Y.position.y=ie+Math.sin(z*2.4+Tt)*.22*Math.max(.45,ce);const qt=.92+Math.sin(z*2.1+Tt*1.3)*.12;Y.scale.setScalar(qt)}const us=U.origins.yellow,oe=U.radii.yellow;for(let st=0;st<f.length;st++){const Y=f[st];!Y.awakened&&oe>1&&Math.hypot(Y.position.x-us.x,Y.position.z-us.z)<oe&&(Y.awakened=!0);const Tt=Y.mesh.getObjectByName("bodyRoot"),ie=Y.mesh.getObjectByName("leftArm"),qt=Y.mesh.getObjectByName("rightArm");if(Y.awakened&&Tt){if(Tt.position.y=Math.abs(Math.sin(z*3.2+Y.phase))*.14,Tt.rotation.z=Math.sin(z*2.4+Y.phase)*.07,Y.position.distanceTo(Z)<16){const Fe=Math.atan2(Z.x-Y.position.x,Z.z-Y.position.z),qi=Math.atan2(Math.sin(Fe-Y.mesh.rotation.y),Math.cos(Fe-Y.mesh.rotation.y));Y.mesh.rotation.y+=qi*Math.min(1,E*3)}qt&&(qt.rotation.z=-2.2+Math.sin(z*6.5+Y.phase)*.45),ie&&(ie.rotation.z=.25+Math.sin(z*3+Y.phase)*.15)}else Tt&&(Tt.position.y=0,Tt.rotation.z=0,qt&&(qt.rotation.z=0),ie&&(ie.rotation.z=0))}}}}const fe=12,Ra=.115,Da=.092,he=28,ws=10,ge=24,Qe=.175,Se=48,ys=8,ii=new p,ni=new p,ai=new p,Dt=new p,ri=new p(0,1,0),vt=new p,Wt=new p,li=new p,Ht=new p,ci=new _e,De={color:"#b8221b",rimColor:"#ffd480",length:.018,layers:4,density:1.35,opacity:.68,colorChannel:"always",windAmplitude:.004},bs={color:"#c4271f",rimColor:"#ffd886",length:.015,layers:3,density:1.4,opacity:.62,colorChannel:"always",windAmplitude:.006},La={color:"#be241d",rimColor:"#ffd47e",length:.017,layers:3,density:1.35,opacity:.68,colorChannel:"always",windAmplitude:.005};function za(a,t){const s=B.clamp(t,0,1)*(a.length-1),o=Math.min(a.length-2,Math.floor(s)),i=s-o,n=B.lerp(a[o][0],a[o+1][0],i),r=B.lerp(a[o][1],a[o+1][1],i);return[n,r]}function Le(a,t){const{rows:e,ribDepth:s,stitchesPerRow:o,beadDepth:i=s*.36,radialSegs:n=36,stepsPerRow:r=4,uvScaleX:l=3,uvScaleY:c=Math.max(1.5,e*.32)}=t,h=Math.max(12,Math.round(e*r)),u=n+1,f=(h+1)*u,d=new Float32Array(f*3),m=new Float32Array(f*2),g=[];for(let v=0;v<=h;v++){const x=v/h,[w,S]=za(a,x),y=Math.sin(x*Math.PI),P=x*e,M=Math.floor(P),R=P-M,k=Math.pow(Math.sin(R*Math.PI),.68)*s*y;for(let T=0;T<=n;T++){const F=T/n,D=F*Math.PI*2,L=M%2*Math.PI,H=.5+.5*Math.cos(D*o+L),G=Math.pow(H,1.35)*i*y*Math.sin(R*Math.PI),j=Math.sin(D*3+S*9)*.0025*y,W=Math.max(.001,w+k+G+j),_=v*u+T;d[_*3]=Math.sin(D)*W,d[_*3+1]=S,d[_*3+2]=Math.cos(D)*W,m[_*2]=F*l,m[_*2+1]=x*c}}for(let v=0;v<h;v++)for(let x=0;x<n;x++){const w=v*u+x,S=(v+1)*u+x,y=(v+1)*u+(x+1),P=v*u+(x+1);g.push(w,P,S),g.push(S,P,y)}const b=new Gt;return b.setAttribute("position",new St(d,3)),b.setAttribute("uv",new St(m,2)),b.setIndex(g),b.computeVertexNormals(),b}function io(a,t=.0045,e=26){const s=a.attributes.position,o=a.attributes.normal,i=a.attributes.uv;for(let n=0;n<s.count;n++){const r=i?i.getX(n):0,l=i?i.getY(n):0,c=Math.sin(r*e+l*Math.PI*6)*t;s.setXYZ(n,s.getX(n)+o.getX(n)*c,s.getY(n)+o.getY(n)*c,s.getZ(n)+o.getZ(n)*c)}return s.needsUpdate=!0,a.computeVertexNormals(),a}function hi(a,t,e,s=!1){const o=t+1,i=a*o,n=new Float32Array(i*3),r=new Float32Array(i*3),l=new Float32Array(i*2),c=s?new Float32Array(i*3):null;for(let f=0;f<a;f++){const d=f/(a-1);for(let m=0;m<=t;m++){const g=f*o+m;if(l[g*2]=m/t,l[g*2+1]=d*e,c){const b=1-Math.pow(d,2.2)*.28;c[g*3]=b,c[g*3+1]=b,c[g*3+2]=b}}}const h=[];for(let f=0;f<a-1;f++)for(let d=0;d<t;d++){const m=f*o+d,g=(f+1)*o+d,b=(f+1)*o+(d+1),v=f*o+(d+1);h.push(m,g,v),h.push(g,b,v)}const u=new Gt;return u.setAttribute("position",new St(n,3)),u.setAttribute("normal",new St(r,3)),u.setAttribute("uv",new St(l,2)),c&&u.setAttribute("color",new St(c,3)),u.setIndex(h),u}class Ea{root;worldEffects;rig;bodyMat;trimMat;scarfMat;goldStitchMat;eyeMat;trailMat;glowMat;unravelStrandMat;leftEyelid;rightEyelid;stitchGlowMesh;scarfChains=[];scarfTassels=[];trailNodes=[];trailPrev=[];trailSmooth=[];trailGeo;trailMesh;unravelGroup;unravelSpiralMesh;unravelHaloMesh;unravelProgress=0;torsoGroupMesh;headGroupMesh;collarMesh;simInitialized=!1;simTime=0;constructor(t,e){this.root=new J,this.root.name="StitchRoot",this.worldEffects=new J,this.worldEffects.name="StitchWorldEffects",this.bodyMat=Ns(t,{color:"#b6201c",sheenColor:"#ffad7a",sheen:.96,sheenRoughness:.68,roughness:.89,normalScale:1.65,bumpScale:.068,repeat:[2,2],colorChannel:"always",fuzzStrength:1.15}),this.trimMat=nt(t,{color:"#881614",sheenColor:"#f08e68",sheen:.92,sheenRoughness:.72,roughness:.91,normalScale:1.55,repeat:[2,2],colorChannel:"always",fuzzStrength:1.05}),this.scarfMat=Ns(t,{color:"#c4261f",sheenColor:"#ffba82",sheen:.98,sheenRoughness:.65,roughness:.87,normalScale:1.55,bumpScale:.06,repeat:[2,5],colorChannel:"always",fuzzStrength:1.2,side:de}),this.goldStitchMat=nt(t,{color:"#f2c138",sheenColor:"#fff1b0",sheen:.95,roughness:.84,normalScale:1.15,repeat:[1,1],colorChannel:"always",emissive:"#593b08",emissiveIntensity:.22,fuzzStrength:.95}),this.eyeMat=is({color:"#0e0a09",roughness:.08,clearcoat:1,clearcoatRoughness:.06}),this.trailMat=Ns(t,{color:"#be221c",sheenColor:"#ffb57c",sheen:.96,roughness:.88,normalScale:1.5,repeat:[1,14],colorChannel:"always",vertexColors:!0,fuzzStrength:1.22}),this.glowMat=new Kt({color:"#ff7a48",transparent:!0,opacity:0,blending:Ye,depthWrite:!1}),this.unravelStrandMat=new re({color:"#e83428",emissive:"#ff5c38",emissiveIntensity:1.5,roughness:.55,metalness:0,transparent:!0,opacity:.96});const s=new J;this.root.add(s);const o=new J;o.position.set(0,.36,0),s.add(o);const i=new J;i.position.set(0,.01,0),o.add(i),this.torsoGroupMesh=new J,i.add(this.torsoGroupMesh);const n=Le([[.01,0],[.145,.018],[.215,.07],[.228,.145],[.218,.225],[.202,.305],[.175,.365],[.135,.4],[.01,.41]],{rows:8,ribDepth:.014,stitchesPerRow:18,radialSegs:36,stepsPerRow:4,uvScaleX:3,uvScaleY:2.5}),r=new A(n,this.bodyMat);r.name="StitchTorso",r.castShadow=!0,r.receiveShadow=!0,Lt(r,De),this.torsoGroupMesh.add(r);const l=new J;l.position.set(0,.395,0);const c=new Ft(.188,.056,14,34);io(c,.0085,32);const h=new A(c,this.scarfMat);h.name="StitchCollarLower",h.rotation.x=Math.PI*.5,h.scale.set(1.06,1.04,.88),h.castShadow=!0,h.receiveShadow=!0,Lt(h,bs),l.add(h);const u=new Ft(.186,.054,14,34);io(u,.0085,30);const f=new A(u,this.scarfMat);f.name="StitchCollarUpper",f.rotation.x=Math.PI*.51,f.rotation.y=.14,f.position.set(0,.068,.006),f.scale.set(1.04,1.02,.86),f.castShadow=!0,f.receiveShadow=!0,Lt(f,bs),l.add(f);const d=new Ue(.0125,.064,5,10),m=(Q,tt,it,lt)=>{const ft=new J;ft.position.set(Q,tt,it),ft.rotation.y=lt;const Rt=new A(d,this.goldStitchMat);Rt.rotation.z=Math.PI*.25;const gt=new A(d,this.goldStitchMat);gt.rotation.z=-Math.PI*.25,gt.position.z=.008,ft.add(Rt,gt),l.add(ft)};m(.236,.036,-.02,Math.PI*.54),m(-.236,.036,.04,-Math.PI*.44);const g=new ut(.068,14,12),b=new A(g,this.scarfMat);b.position.set(-.08,.025,-.195),b.scale.set(1.2,.92,1),b.castShadow=!0,l.add(b),i.add(l),this.collarMesh=l;const v=new J;v.position.set(0,.455,0),i.add(v),this.headGroupMesh=new J,v.add(this.headGroupMesh);const x=Le([[.01,-.02],[.16,.005],[.268,.068],[.318,.148],[.334,.238],[.326,.325],[.295,.405],[.232,.468],[.135,.506],[.01,.522]],{rows:12,ribDepth:.0125,stitchesPerRow:24,radialSegs:44,stepsPerRow:4,uvScaleX:3.5,uvScaleY:3.5}),w=new A(x,this.bodyMat);w.name="StitchHead",w.scale.set(1.04,.96,1.02),w.castShadow=!0,w.receiveShadow=!0,Lt(w,De),this.headGroupMesh.add(w);const S=new J;S.position.set(0,.495,-.01),this.headGroupMesh.add(S);const y=[{radius:.022,pts:[new p(0,-.025,0),new p(-.022,.115,.055),new p(-.088,.22,.018),new p(-.018,.252,-.045),new p(.028,.135,-.042),new p(.006,-.015,0)]},{radius:.021,pts:[new p(0,-.025,0),new p(.036,.105,-.025),new p(.052,.215,-.105),new p(-.012,.185,-.158),new p(-.012,.072,-.088),new p(0,-.015,0)]},{radius:.018,pts:[new p(0,-.02,-.01),new p(.052,.072,-.088),new p(.064,.128,-.17),new p(.022,.088,-.2),new p(.014,.042,-.168)]}];for(let Q=0;Q<y.length;Q++){const tt=new pt(y[Q].pts),it=new zt(tt,26,y[Q].radius,10,!1);io(it,.0035,32);const lt=new A(it,Q===1?this.scarfMat:this.bodyMat);lt.name=`StitchCrownLoop_${Q}`,lt.castShadow=!0,Lt(lt,{...bs,length:.014,layers:3}),S.add(lt)}const P=new ut(.052,20,16),M=new ut(.013,10,8),R=new ut(.006,8,6),k=new Kt({color:"#fff3d4"}),T=new ut(.056,16,10,0,Math.PI*2,0,Math.PI*.56),F=Q=>{const tt=new J;tt.position.set(Q*.122,.256,.304),tt.rotation.y=Q*.34,tt.rotation.x=-.05;const it=new A(P,this.eyeMat);it.scale.set(1,1.04,.84),it.castShadow=!0,tt.add(it);const lt=new A(M,k);lt.position.set(.014,.018,.036),tt.add(lt);const ft=new A(R,k);ft.position.set(-.014,-.015,.035),tt.add(ft);const Rt=new A(T,this.bodyMat);return Rt.scale.set(1.04,1.06,.88),Rt.rotation.x=-Math.PI*.62,tt.add(Rt),this.headGroupMesh.add(tt),Rt};this.leftEyelid=F(1),this.rightEyelid=F(-1);const D=Q=>{const tt=new J;tt.position.set(Q*.215,.315,.01),i.add(tt);const it=Le([[.01,-.18],[.058,-.165],[.066,-.09],[.072,-.02],[.058,.025],[.01,.045]],{rows:4,ribDepth:.0085,stitchesPerRow:12,radialSegs:20,stepsPerRow:3,uvScaleX:2,uvScaleY:1.5}),lt=new A(it,this.bodyMat);lt.name=Q>0?"StitchLeftUpperArm":"StitchRightUpperArm",lt.castShadow=!0,lt.receiveShadow=!0,Lt(lt,{...De,layers:3,length:.015}),tt.add(lt);const ft=new J;ft.position.set(0,-.155,0),tt.add(ft);const Rt=Le([[.01,-.175],[.062,-.155],[.066,-.1],[.058,-.03],[.052,.015],[.01,.03]],{rows:4,ribDepth:.008,stitchesPerRow:12,radialSegs:20,stepsPerRow:3,uvScaleX:2,uvScaleY:1.5}),gt=new A(Rt,this.bodyMat);gt.name=Q>0?"StitchLeftForearm":"StitchRightForearm",gt.castShadow=!0,gt.receiveShadow=!0,Lt(gt,{...De,layers:3,length:.015}),ft.add(gt);const Et=new ut(.027,10,8),Vt=new A(Et,this.bodyMat);return Vt.position.set(-Q*.044,-.135,.032),Vt.scale.set(.92,1.15,.95),ft.add(Vt),{shoulder:tt,forearm:ft}},L=D(1),H=D(-1),G=new be;G.position.set(0,-.185,.045),H.forearm.add(G),this.stitchGlowMesh=new A(new ut(.08,12,10),this.glowMat),G.add(this.stitchGlowMesh);const j=Q=>{const tt=new J;tt.position.set(Q*.128,0,0),o.add(tt);const it=Le([[.01,-.24],[.074,-.22],[.078,-.13],[.086,-.04],[.076,.02],[.01,.045]],{rows:5,ribDepth:.009,stitchesPerRow:13,radialSegs:22,stepsPerRow:3,uvScaleX:2,uvScaleY:1.8}),lt=new A(it,this.bodyMat);lt.name=Q>0?"StitchLeftLeg":"StitchRightLeg",lt.castShadow=!0,lt.receiveShadow=!0,Lt(lt,{...De,layers:3,length:.015}),tt.add(lt);const ft=new J;ft.position.set(0,-.23,0),tt.add(ft);const Rt=Le([[.01,-.13],[.085,-.122],[.095,-.085],[.088,-.035],[.075,.005],[.01,.02]],{rows:3,ribDepth:.008,stitchesPerRow:12,radialSegs:20,stepsPerRow:3,uvScaleX:2,uvScaleY:1.2}),gt=new A(Rt,this.bodyMat);return gt.name=Q>0?"StitchLeftBoot":"StitchRightBoot",gt.position.set(0,0,.022),gt.scale.set(.98,1,1.24),gt.castShadow=!0,gt.receiveShadow=!0,Lt(gt,{...De,layers:3,length:.014}),ft.add(gt),{hip:tt,foot:ft}},W=j(1),_=j(-1),N=new be;N.position.set(-.08,.415,-.195),i.add(N);const X=new be;X.position.set(.04,-.22,-.16),i.add(X),this.rig={root:this.root,visualRoot:s,pelvis:o,torso:i,head:v,leftArm:L.shoulder,leftForearm:L.forearm,rightArm:H.shoulder,rightForearm:H.forearm,leftLeg:W.hip,leftFoot:W.foot,rightLeg:_.hip,rightFoot:_.foot,crownTuft:S,scarfAttach:N,tailThreadAttach:X,stitchHandAnchor:G};const I=(Q,tt,it,lt,ft,Rt,gt)=>{const Et=[],Vt=[],jt=[];for(let se=0;se<fe;se++)Et.push(new p(0,.85,-se*tt)),Vt.push(new p(0,.85,-se*tt));for(let se=0;se<he;se++)jt.push(new p);const Me=hi(he,ws,4.5,!1),ee=new A(Me,this.scarfMat);return ee.name=Q,ee.castShadow=!0,ee.receiveShadow=!0,ee.frustumCulled=!1,Lt(ee,bs),this.worldEffects.add(ee),{nodes:Et,prev:Vt,smooth:jt,geo:Me,mesh:ee,segLen:tt,widthStart:it,widthEnd:lt,phaseOffset:ft,liftBias:Rt,sideBias:gt}};this.scarfChains.push(I("StitchScarfUpper",Ra,.048,.058,0,1.9,-.32),I("StitchScarfLower",Da,.042,.05,2.1,-1.1,.42));const q=new Ue(.0055,.058,4,8);q.translate(0,-.032,0);for(let Q=0;Q<6;Q++){const tt=new A(q,Q%2===0?this.scarfMat:this.trimMat);tt.castShadow=!0,tt.frustumCulled=!1,this.scarfTassels.push(tt),this.worldEffects.add(tt)}for(let Q=0;Q<ge;Q++)this.trailNodes.push(new p(0,.2,-Q*Qe)),this.trailPrev.push(new p(0,.2,-Q*Qe));for(let Q=0;Q<Se;Q++)this.trailSmooth.push(new p);this.trailGeo=hi(Se,ys,12,!0),this.trailMesh=new A(this.trailGeo,this.trailMat),this.trailMesh.name="StitchTrailingYarnCord",this.trailMesh.castShadow=!0,this.trailMesh.receiveShadow=!0,this.trailMesh.frustumCulled=!1,Lt(this.trailMesh,La),this.worldEffects.add(this.trailMesh),this.unravelGroup=new J,this.unravelGroup.visible=!1,this.root.add(this.unravelGroup);const et=[],at=72;for(let Q=0;Q<=at;Q++){const tt=Q/at,it=tt*Math.PI*10,lt=B.lerp(.28,.95,Math.pow(tt,1.3))*(1-tt*.25),ft=tt*14;et.push(new p(Math.cos(it)*lt,ft,Math.sin(it)*lt))}const mt=new pt(et),xt=new zt(mt,96,.034,8,!1);this.unravelSpiralMesh=new A(xt,this.unravelStrandMat),this.unravelGroup.add(this.unravelSpiralMesh);const yt=new Ft(.34,.026,10,28);this.unravelHaloMesh=new A(yt,this.unravelStrandMat),this.unravelHaloMesh.rotation.x=Math.PI*.5,this.unravelGroup.add(this.unravelHaloMesh),e&&(e.add(this.root),e.add(this.worldEffects))}getStitchHandWorldPosition(t=new p){return this.root.updateMatrixWorld(!0),this.rig.stitchHandAnchor.getWorldPosition(t)}getChestWorldPosition(t=new p){return this.root.updateMatrixWorld(!0),t.set(this.root.position.x,this.root.position.y+.72,this.root.position.z)}setBlink(t){const e=B.clamp(t,0,1),s=B.lerp(-Math.PI*.62,.05,e);this.leftEyelid.rotation.x=s,this.rightEyelid.rotation.x=s}setStitchGlow(t){const e=B.clamp(t,0,1.5);this.glowMat.opacity=e*.58;const s=.65+e*.55;this.stitchGlowMesh.scale.setScalar(s),this.stitchGlowMesh.visible=e>.02}setUnravelProgress(t){const e=B.clamp(t,0,1);this.unravelProgress=e;const s=(u,f)=>1-B.smoothstep(e,u,f),o=s(0,.32),i=s(.2,.66),n=s(.32,.74),r=s(.38,.8),l=s(.58,.96),c=(u,f)=>{u.visible=f>.02,u.visible&&u.scale.setScalar(Math.max(.01,f))};c(this.rig.leftLeg,o),c(this.rig.rightLeg,o),c(this.torsoGroupMesh,i),c(this.rig.leftArm,n),c(this.rig.rightArm,n),c(this.collarMesh,r),c(this.headGroupMesh,l);for(let u=0;u<this.scarfChains.length;u++)this.scarfChains[u].mesh.visible=r>.05;for(let u=0;u<this.scarfTassels.length;u++)this.scarfTassels[u].visible=r>.05;this.trailMesh.visible=e<.88;const h=e>.015;if(this.unravelGroup.visible=h,h){const u=e*1.45;this.unravelHaloMesh.position.y=u;const f=Math.sin(Math.min(1,e/.95)*Math.PI)*1.15;this.unravelHaloMesh.scale.setScalar(Math.max(.05,f)),this.unravelHaloMesh.rotation.z=e*Math.PI*6,this.unravelSpiralMesh.position.y=u*.65;const d=B.smoothstep(e,.01,.85);this.unravelSpiralMesh.scale.set(.55+d*.65,Math.max(.08,d*1.25),.55+d*.65),this.unravelSpiralMesh.rotation.y=e*Math.PI*5.2,this.unravelStrandMat.emissiveIntensity=1.2+Math.sin(e*Math.PI)*1.4,this.unravelStrandMat.opacity=e>.96?(1-e)*25:.95}}getUnravelProgress(){return this.unravelProgress}resetSimulation(t){this.root.updateMatrixWorld(!0);const e=this.rig.scarfAttach.getWorldPosition(ii),s=this.rig.tailThreadAttach.getWorldPosition(ni),o=this.root.rotation.y,i=-Math.sin(o),n=-Math.cos(o),r=Math.cos(o),l=-Math.sin(o),c=i*.42-r*.9,h=n*.42-l*.9;for(let d=0;d<this.scarfChains.length;d++){const m=this.scarfChains[d];for(let g=0;g<fe;g++){const b=g/(fe-1),v=d===0?Math.sin(b*Math.PI*1.9)*.16+b*.18:Math.sin(b*Math.PI*1.6+1.4)*.11-b*.14,x=Math.cos(b*Math.PI*1.7+m.phaseOffset)*.11*b,w=e.x+(c+i*x)*g*m.segLen,S=e.z+(h+n*x)*g*m.segLen;let y=e.y+v;t&&(y=Math.max(y,t.getHeightAt(w,S)+.14)),m.nodes[g].set(w,y,S),m.prev[g].copy(m.nodes[g])}}this.trailNodes[0].copy(s),this.trailPrev[0].copy(s);let u=s.x,f=s.z;for(let d=1;d<ge;d++){const m=d/(ge-1),g=B.lerp(.55,1.15,Math.pow(m,.7))+Math.sin(m*Math.PI*2.1)*.34,b=Math.cos(g)*Qe,v=Math.sin(g)*Qe,x=u+i*b+r*v,w=f+n*b+l*v,S=t?t.getHeightAt(x,w)+.042+Math.exp(-d*.75)*.09:s.y-Math.min(.18,m*.35);this.trailNodes[d].set(x,S,w),this.trailPrev[d].copy(this.trailNodes[d]),u=x,f=w}this.simInitialized=!!t,this.rebuildAllScarfMeshes(t),this.rebuildTrailMesh(t)}updatePhysics(t,e,s){this.root.parent&&this.worldEffects.parent!==this.root.parent&&this.root.parent.add(this.worldEffects);const o=Math.min(Math.max(t,.001),.05);if(this.simTime+=o,this.root.updateMatrixWorld(!0),!this.simInitialized){this.resetSimulation(s);return}const i=this.rig.scarfAttach.getWorldPosition(ii),n=this.rig.tailThreadAttach.getWorldPosition(ni);if(i.distanceToSquared(this.scarfChains[0].nodes[0])>36){this.resetSimulation(s);return}li.set(this.root.position.x,this.root.position.y+.62,this.root.position.z);const r=this.root.rotation.y,l=-Math.sin(r),c=-Math.cos(r),h=Math.cos(r),u=-Math.sin(r),f=e.length(),d=1-B.clamp(f/3.5,0,1),m=l*(.45+.55*(1-d))-h*.92*d,g=c*(.45+.55*(1-d))-u*.92*d,b=m*5.2+Math.sin(this.simTime*1.75)*1.9,v=g*5.2+Math.cos(this.simTime*1.35)*1.7,x=2,w=o/x,S=w*w;for(let y=0;y<x;y++){for(let P=0;P<this.scarfChains.length;P++){const M=this.scarfChains[P];M.nodes[0].copy(i),M.prev[0].copy(i);for(let R=1;R<fe;R++){const k=M.nodes[R],T=M.prev[R],F=R/(fe-1),D=.915-F*.02,L=(k.x-T.x)*D,H=(k.y-T.y)*D,G=(k.z-T.z)*D;T.copy(k);const j=Math.sin(this.simTime*4.4-R*.72+M.phaseOffset),W=Math.cos(this.simTime*3.8-R*.68+M.phaseOffset),_=(2.8+f*.45)*Math.pow(F,.8),N=M.sideBias*(1.2+F*1.4),X=b*(.62+F*.75)+h*N+j*_*.9-e.x*.55,I=-4.4+M.liftBias*(.75+F*.7)+Math.min(4.2,f*.48)*F+W*(3.6+f*.35)*F,q=v*(.62+F*.75)+u*N+Math.cos(this.simTime*4.1-R*.62+M.phaseOffset)*_*.75-e.z*.55;k.x+=L+X*S,k.y+=H+I*S,k.z+=G+q*S}for(let R=0;R<5;R++){M.nodes[0].copy(i);for(let k=1;k<fe;k++){const T=M.nodes[k-1],F=M.nodes[k];Ht.subVectors(F,T);const D=Ht.length();if(D>1e-5){const G=(D-M.segLen)/D;k===1?F.addScaledVector(Ht,-G):(T.addScaledVector(Ht,G*.38),F.addScaledVector(Ht,-G*.62))}if(k<fe-1){const G=M.nodes[k+1];F.x+=((T.x+G.x)*.5-F.x)*.045,F.y+=((T.y+G.y)*.5-F.y)*.045,F.z+=((T.z+G.z)*.5-F.z)*.045}Ht.subVectors(F,li);const L=Ht.length(),H=.295;if(L<H&&L>1e-4&&F.addScaledVector(Ht,(H-L)/L),s){const G=s.getHeightAt(F.x,F.z)+.14;F.y<G&&(F.y=G)}}}}this.trailNodes[0].copy(n),this.trailPrev[0].copy(n);for(let P=1;P<ge;P++){const M=this.trailNodes[P],R=this.trailPrev[P],k=P/(ge-1),T=s?s.getHeightAt(M.x,M.z)+.055:0,F=M.y<=T+.04,D=F?.78:.91,L=(M.x-R.x)*D,H=(M.y-R.y)*D,G=(M.z-R.z)*D;R.copy(M);const j=F?.25:1,_=Math.sin(this.simTime*3.2-P*.42)*.65*j*k,N=-11.5,X=Math.cos(this.simTime*2.8-P*.45)*.65*j*k;M.x+=L+_*S,M.y+=H+N*S,M.z+=G+X*S}for(let P=0;P<5;P++){this.trailNodes[0].copy(n);for(let M=1;M<ge;M++){const R=this.trailNodes[M-1],k=this.trailNodes[M];Ht.subVectors(k,R);const T=Ht.length();if(T>1e-5){const F=(T-Qe)/T;M===1?k.addScaledVector(Ht,-F):(R.addScaledVector(Ht,F*.35),k.addScaledVector(Ht,-F*.65))}if(M<ge-1){const F=this.trailNodes[M+1];k.x+=((R.x+F.x)*.5-k.x)*.14,k.y+=((R.y+F.y)*.5-k.y)*.14,k.z+=((R.z+F.z)*.5-k.z)*.14}if(s){const F=s.getHeightAt(k.x,k.z)+.042;k.y<F&&(k.y=F)}}}}this.unravelGroup.visible&&(this.unravelSpiralMesh.rotation.y+=o*1.1),this.rebuildAllScarfMeshes(s),this.rebuildTrailMesh(s)}rebuildAllScarfMeshes(t){let e=0;for(let s=0;s<this.scarfChains.length;s++){const o=this.scarfChains[s];this.rebuildScarfChainMesh(o,e,s,t),e+=3}}rebuildScarfChainMesh(t,e,s,o){const i=fe-1,n=s===0;for(let w=0;w<he;w++){const S=w/(he-1),y=S*i,P=Math.min(i-1,Math.floor(y)),M=y-P,R=Math.max(0,P-1),k=Math.min(i,P+1),T=Math.min(i,P+2),F=t.nodes[R],D=t.nodes[P],L=t.nodes[k],H=t.nodes[T],G=M*M,j=G*M,W=t.smooth[w];W.x=.5*(2*D.x+(-F.x+L.x)*M+(2*F.x-5*D.x+4*L.x-H.x)*G+(-F.x+3*D.x-3*L.x+H.x)*j),W.y=.5*(2*D.y+(-F.y+L.y)*M+(2*F.y-5*D.y+4*L.y-H.y)*G+(-F.y+3*D.y-3*L.y+H.y)*j),W.z=.5*(2*D.z+(-F.z+L.z)*M+(2*F.z-5*D.z+4*L.z-H.z)*G+(-F.z+3*D.z-3*L.z+H.z)*j);const _=Math.sin(Math.min(1,S*1.15)*Math.PI*.5)*S,N=Math.sin(S*Math.PI*2.15-this.simTime*3.4+t.phaseOffset)*.145*_+(n?Math.sin(S*Math.PI)*.12:-Math.sin(S*Math.PI*.9)*.08),X=Math.cos(S*Math.PI*1.85-this.simTime*2.8+t.phaseOffset)*.11*_;if(W.y+=N,W.z+=X,o){const I=o.getHeightAt(W.x,W.z)+.12;W.y<I&&(W.y=I)}}const r=t.geo.attributes.position,l=t.geo.attributes.normal,c=ws+1;let h=1,u=0,f=0;for(let w=0;w<he;w++){const S=t.smooth[w];w===0?Dt.subVectors(t.smooth[1],S):w===he-1?Dt.subVectors(S,t.smooth[w-1]):Dt.subVectors(t.smooth[w+1],t.smooth[w-1]),Dt.lengthSq()<1e-7?Dt.set(0,0,-1):Dt.normalize(),vt.crossVectors(Dt,ri),vt.lengthSq()<1e-4?vt.set(h,u,f):(vt.normalize(),h=vt.x,u=vt.y,f=vt.z),Wt.crossVectors(vt,Dt).normalize();const y=w/(he-1),P=(n?1.05:.88)+Math.sin(y*Math.PI*1.5-this.simTime*2.1+t.phaseOffset)*.34,M=Math.cos(P),R=Math.sin(P),k=vt.x*M+Wt.x*R,T=vt.y*M+Wt.y*R,F=vt.z*M+Wt.z*R,D=-vt.x*R+Wt.x*M,L=-vt.y*R+Wt.y*M,H=-vt.z*R+Wt.z*M,G=1+Math.sin(y*Math.PI*8)*.03,j=y>.78?B.lerp(1,.38,Math.pow((y-.78)/.22,1.35)):1,W=B.lerp(t.widthStart,t.widthEnd,Math.pow(y,.65))*G*j,_=B.lerp(.012,.0085,y)*(.65+.35*j);for(let N=0;N<=ws;N++){const X=N/ws*Math.PI*2,I=Math.cos(X),q=Math.sin(X),et=k*(I*W)+D*(q*_),at=T*(I*W)+L*(q*_),mt=F*(I*W)+H*(q*_),xt=w*c+N;r.setXYZ(xt,S.x+et,S.y+at,S.z+mt);const yt=k*I/Math.max(.01,W)+D*q/Math.max(.005,_),Q=T*I/Math.max(.01,W)+L*q/Math.max(.005,_),tt=F*I/Math.max(.01,W)+H*q/Math.max(.005,_),it=Math.hypot(yt,Q,tt)||1;l.setXYZ(xt,yt/it,Q/it,tt/it)}}r.needsUpdate=!0,l.needsUpdate=!0;const d=t.smooth[he-1],m=t.smooth[he-2];Dt.subVectors(d,m).normalize(),vt.set(h,u,f).normalize(),Wt.crossVectors(vt,Dt).normalize();const g=(n?1.05:.88)+Math.sin(Math.PI*1.5-this.simTime*2.1+t.phaseOffset)*.34,b=vt.x*Math.cos(g)+Wt.x*Math.sin(g),v=vt.y*Math.cos(g)+Wt.y*Math.sin(g),x=vt.z*Math.cos(g)+Wt.z*Math.sin(g);ai.copy(Dt).add(new p(0,-.18,0)).normalize(),ci.setFromUnitVectors(new p(0,-1,0),ai);for(let w=0;w<3;w++){const S=this.scarfTassels[e+w];if(!S)continue;const y=w-1,P=y*t.widthEnd*.28;S.position.set(d.x+b*P,d.y+v*P,d.z+x*P),S.quaternion.copy(ci),S.rotateZ(Math.sin(this.simTime*5+(e+w)*1.3)*.12+y*.1)}}rebuildTrailMesh(t){const e=ge-1;for(let n=0;n<Se;n++){const r=n/(Se-1)*e,l=Math.min(e-1,Math.floor(r)),c=r-l,h=Math.max(0,l-1),u=Math.min(e,l+1),f=Math.min(e,l+2),d=this.trailNodes[h],m=this.trailNodes[l],g=this.trailNodes[u],b=this.trailNodes[f],v=c*c,x=v*c,w=this.trailSmooth[n];if(w.x=.5*(2*m.x+(-d.x+g.x)*c+(2*d.x-5*m.x+4*g.x-b.x)*v+(-d.x+3*m.x-3*g.x+b.x)*x),w.y=.5*(2*m.y+(-d.y+g.y)*c+(2*d.y-5*m.y+4*g.y-b.y)*v+(-d.y+3*m.y-3*g.y+b.y)*x),w.z=.5*(2*m.z+(-d.z+g.z)*c+(2*d.z-5*m.z+4*g.z-b.z)*v+(-d.z+3*m.z-3*g.z+b.z)*x),t){const S=t.getHeightAt(w.x,w.z)+.04;w.y<S&&(w.y=S)}}const s=this.trailGeo.attributes.position,o=this.trailGeo.attributes.normal,i=ys+1;for(let n=0;n<Se;n++){const r=this.trailSmooth[n];n===0?Dt.subVectors(this.trailSmooth[1],r):n===Se-1?Dt.subVectors(r,this.trailSmooth[n-1]):Dt.subVectors(this.trailSmooth[n+1],this.trailSmooth[n-1]),Dt.lengthSq()<1e-7?Dt.set(0,0,-1):Dt.normalize(),vt.crossVectors(Dt,ri),vt.lengthSq()<1e-4?vt.set(1,0,0):vt.normalize(),Wt.crossVectors(vt,Dt).normalize();const l=n/(Se-1),c=1+Math.sin(l*Math.PI*16)*.05,h=B.lerp(.032,.017,Math.pow(l,1.05))*c;for(let u=0;u<=ys;u++){const f=u/ys*Math.PI*2,d=Math.cos(f),m=Math.sin(f),g=vt.x*d+Wt.x*m,b=vt.y*d+Wt.y*m,v=vt.z*d+Wt.z*m,x=n*i+u;s.setXYZ(x,r.x+g*h,r.y+b*h,r.z+v*h),o.setXYZ(x,g,b,v)}}s.needsUpdate=!0,o.needsUpdate=!0}dispose(){const t=new Set,e=new Set,s=o=>{o.traverse(i=>{if(i instanceof A){i.geometry&&!t.has(i.geometry)&&(t.add(i.geometry),i.geometry.dispose());const n=Array.isArray(i.material)?i.material:[i.material];for(const r of n)r&&!e.has(r)&&(e.add(r),r.dispose())}})};s(this.root),s(this.worldEffects),this.worldEffects.removeFromParent(),this.root.removeFromParent()}}const Ms=new p,ue=new p,Ss=new p,Ba=new p,no=new ls,ao=new wn,Cs=new p,ui=new p,di=new p,Ia=new p,ro=new p,pi=new p;function ne(a,t,e,s){return B.lerp(a,t,1-Math.exp(-e*s))}function mi(a){const t=B.clamp(a,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}class Ga{camera;domElement;yaw=0;pitch=.3;targetYaw=0;targetPitch=.3;preferredDistance=5.2;currentDistance=5.2;minDistance=3;maxDistance=8.4;minPitch=-.24;maxPitch=1.12;sensitivity=1;enabled=!0;isDragging=!1;lastPointerX=0;lastPointerY=0;pointerLocked=!1;smoothedFocus=new p(0,4,98);currentLookAt=new p(0,4,90);currentPos=new p(0,6.5,103.5);lookAhead=new p;initialized=!1;baseFov=56;currentFov=56;menuMode=!0;menuElapsed=0;menuAnchor=new p(0,3,98);menuLookTarget=new p(0,8.5,45);cinematicActive=!1;cinematicPoseMode=!1;cinematicStartPos=new p;cinematicStartLook=new p;cinematicStartFov=56;cinematicTargetPos=new p;cinematicTargetLook=new p;cinematicTargetFov=52;cinematicElapsed=0;cinematicDuration=1.5;cinematicHold=2;cinematicOrbitSpeed=0;cinematicOrbitRadius=0;cinematicAutoRelease=!1;cinematicOnComplete;releaseBlendTimer=0;releaseBlendDuration=0;releaseFromPos=new p;releaseFromLook=new p;onMouseMoveBound;onPointerDownBound;onPointerUpBound;onWheelBound;onPointerLockChangeBound;constructor(t,e){this.camera=t,this.domElement=e,this.baseFov=t.fov||56,this.currentFov=this.baseFov,this.onMouseMoveBound=this.handleMouseMove.bind(this),this.onPointerDownBound=this.handlePointerDown.bind(this),this.onPointerUpBound=this.handlePointerUp.bind(this),this.onWheelBound=this.handleWheel.bind(this),this.onPointerLockChangeBound=this.handlePointerLockChange.bind(this),window.addEventListener("mousemove",this.onMouseMoveBound),this.domElement.addEventListener("pointerdown",this.onPointerDownBound),window.addEventListener("pointerup",this.onPointerUpBound),this.domElement.addEventListener("wheel",this.onWheelBound,{passive:!0}),document.addEventListener("pointerlockchange",this.onPointerLockChangeBound)}getYaw(){return this.yaw}getPitch(){return this.pitch}isPointerLocked(){return this.pointerLocked}isCinematicActive(){return this.cinematicActive}setEnabled(t){this.enabled=t,t||(this.isDragging=!1)}setSensitivity(t){this.sensitivity=B.clamp(t,.2,3)}setAngles(t,e){if(this.yaw=t,this.targetYaw=t,e!==void 0){const s=B.clamp(e,this.minPitch,this.maxPitch);this.pitch=s,this.targetPitch=s}}snapToTarget(t){this.smoothedFocus.set(t.x,t.y+1.25,t.z),this.initialized=!0,this.lookAhead.set(0,0,0)}setMenuMode(t,e,s){this.menuMode=t,e&&this.menuAnchor.copy(e),s&&this.menuLookTarget.copy(s),t||(this.releaseFromPos.copy(this.camera.position),this.releaseFromLook.copy(this.currentLookAt),this.releaseBlendDuration=.85,this.releaseBlendTimer=.85)}requestPointerLock(){try{if(document.pointerLockElement!==this.domElement&&this.domElement.requestPointerLock){const t=this.domElement.requestPointerLock();t&&typeof t.catch=="function"&&t.catch(()=>{})}}catch{}}exitPointerLock(){try{document.pointerLockElement&&document.exitPointerLock&&document.exitPointerLock()}catch{}}applyLookDelta(t,e){if(!this.enabled||this.cinematicActive||this.menuMode)return;const s=.0024*this.sensitivity;this.targetYaw-=t*s,this.targetPitch=B.clamp(this.targetPitch+e*s,this.minPitch,this.maxPitch)}lookAtWorldPoint(t){const e=t.x-this.smoothedFocus.x,s=t.y-this.smoothedFocus.y,o=t.z-this.smoothedFocus.z,i=Math.hypot(e,o);i>1e-4&&(this.targetYaw=Math.atan2(-e,-o),this.yaw=this.targetYaw);const n=B.clamp(-Math.atan2(s,Math.max(i,.5))+.18,this.minPitch,this.maxPitch);this.targetPitch=n,this.pitch=n}getForwardXZ(t=new p){return t.set(-Math.sin(this.yaw),0,-Math.cos(this.yaw)).normalize()}getRightXZ(t=new p){return t.set(Math.cos(this.yaw),0,-Math.sin(this.yaw)).normalize()}startCinematicShot(t){this.cinematicActive=!0,this.cinematicPoseMode=!1,this.cinematicStartPos.copy(this.camera.position),this.cinematicStartLook.copy(this.currentLookAt),this.cinematicStartFov=this.camera.fov,this.cinematicTargetPos.copy(t.position),this.cinematicTargetLook.copy(t.lookAt),this.cinematicTargetFov=t.fov??52,this.cinematicElapsed=0,this.cinematicDuration=Math.max(.05,t.duration??1.4),this.cinematicHold=Math.max(0,t.holdDuration??1.8),this.cinematicOrbitSpeed=t.orbitSpeed??0,this.cinematicOrbitRadius=t.orbitRadius??Math.hypot(t.position.x-t.lookAt.x,t.position.z-t.lookAt.z),this.cinematicAutoRelease=t.autoRelease??!0,this.cinematicOnComplete=t.onComplete}setCameraPose(t,e,s){this.cinematicActive=!0,this.cinematicPoseMode=!0,this.currentPos.copy(t),this.currentLookAt.copy(e),this.camera.position.copy(t),this.camera.lookAt(e),s!==void 0&&Math.abs(this.camera.fov-s)>.01&&(this.camera.fov=s,this.currentFov=s,this.camera.updateProjectionMatrix())}releaseCinematic(t=.75){this.cinematicActive&&(this.cinematicActive=!1,this.cinematicPoseMode=!1,this.cinematicOnComplete=void 0,t>.01?(this.releaseFromPos.copy(this.camera.position),this.releaseFromLook.copy(this.currentLookAt),this.releaseBlendDuration=t,this.releaseBlendTimer=t):this.releaseBlendTimer=0)}update(t,e,s,o,i,n){const r=Math.min(Math.max(t,1e-4),.1);if(this.cinematicActive&&this.cinematicPoseMode)return;if(this.cinematicActive){this.updateCinematicShot(r);return}if(this.menuMode){this.updateMenuCamera(r,o);return}this.initialized||this.snapToTarget(e),this.yaw=ne(this.yaw,this.targetYaw,18,r),this.pitch=ne(this.pitch,this.targetPitch,18,r),o.getNormalAt(e.x,e.z,pi);const l=B.clamp(1-pi.y,0,.35),c=Math.hypot(s.x,s.z),h=B.clamp(c/10,0,1)*.42;this.getForwardXZ(Ia);const u=c>.4?s.x/c*h:0,f=c>.4?s.z/c*h:0;this.lookAhead.x=ne(this.lookAhead.x,u,4.5,r),this.lookAhead.z=ne(this.lookAhead.z,f,4.5,r);const d=n?.isStitching?.32:0;this.getRightXZ(ro),Ms.set(e.x+this.lookAhead.x+ro.x*d,e.y+1.28+l*.45,e.z+this.lookAhead.z+ro.z*d),this.smoothedFocus.x=ne(this.smoothedFocus.x,Ms.x,14,r),this.smoothedFocus.y=ne(this.smoothedFocus.y,Ms.y,11,r),this.smoothedFocus.z=ne(this.smoothedFocus.z,Ms.z,14,r);const m=Math.cos(this.pitch),g=Math.sin(this.pitch),b=Math.sin(this.yaw),v=Math.cos(this.yaw),x=n?.isSwinging?1.15:n?.isRunning?.45:0,w=B.clamp(this.preferredDistance+x,this.minDistance,this.maxDistance+1.2);Ss.set(b*m,g,v*m).normalize();let S=w;ao.origin.copy(this.smoothedFocus),ao.direction.copy(Ss);const y=.28;for(let T=0;T<i.length;T++){const F=i[T];if(!F.active||(no.copy(F.box).expandByScalar(y),no.containsPoint(this.smoothedFocus)))continue;const D=ao.intersectBox(no,Ba);if(D){const L=this.smoothedFocus.distanceTo(D);L<S&&(S=Math.max(1.15,L-.22))}}const P=5;for(let T=1;T<=P;T++){const F=T/P,D=S*F;Cs.copy(this.smoothedFocus).addScaledVector(Ss,D);const L=o.getHeightAt(Cs.x,Cs.z)+.55;Cs.y<L&&T<P&&(S=Math.min(S,Math.max(1.3,D*.92)))}const M=S<this.currentDistance?20:6.5;this.currentDistance=ne(this.currentDistance,S,M,r),ue.copy(this.smoothedFocus).addScaledVector(Ss,this.currentDistance);const R=o.getHeightAt(ue.x,ue.z)+.62;if(ue.y<R&&(ue.y=R),this.releaseBlendTimer>0){this.releaseBlendTimer=Math.max(0,this.releaseBlendTimer-r);const T=1-this.releaseBlendTimer/Math.max(.001,this.releaseBlendDuration),F=mi(T);ui.lerpVectors(this.releaseFromPos,ue,F),di.lerpVectors(this.releaseFromLook,this.smoothedFocus,F),this.currentPos.copy(ui),this.currentLookAt.copy(di)}else this.currentPos.copy(ue),this.currentLookAt.copy(this.smoothedFocus);this.camera.position.copy(this.currentPos),this.camera.lookAt(this.currentLookAt);let k=this.baseFov;n?.isSwinging?k=this.baseFov+9.5:n?.isRunning&&c>4.2?k=this.baseFov+5.5:n?.isStitching&&(k=this.baseFov-3),this.currentFov=ne(this.currentFov,k,5.5,r),Math.abs(this.camera.fov-this.currentFov)>.02&&(this.camera.fov=this.currentFov,this.camera.updateProjectionMatrix())}updateMenuCamera(t,e){this.menuElapsed+=t;const s=e.getHeightAt(this.menuAnchor.x,this.menuAnchor.z),o=Math.sin(this.menuElapsed*.2)*.22,i=this.menuAnchor.x-1.48+o,n=this.menuAnchor.z+3.25+Math.cos(this.menuElapsed*.15)*.16,r=e.getHeightAt(i,n),l=Math.max(s+1.08+Math.sin(this.menuElapsed*.24)*.07,r+.82);this.currentPos.set(i,l,n),this.currentLookAt.set(this.menuAnchor.x-1.55+o*.2,s+1.32+Math.sin(this.menuElapsed*.16)*.06,this.menuAnchor.z-26),this.camera.position.copy(this.currentPos),this.camera.lookAt(this.currentLookAt);const c=48;Math.abs(this.camera.fov-c)>.02&&(this.currentFov=ne(this.currentFov,c,4,t),this.camera.fov=this.currentFov,this.camera.updateProjectionMatrix())}updateCinematicShot(t){this.cinematicElapsed+=t;const e=Math.min(1,this.cinematicElapsed/this.cinematicDuration),s=mi(e);if(this.cinematicOrbitSpeed!==0&&this.cinematicElapsed>this.cinematicDuration*.3){const o=Math.max(0,this.cinematicElapsed-this.cinematicDuration*.3),n=Math.atan2(this.cinematicTargetPos.x-this.cinematicTargetLook.x,this.cinematicTargetPos.z-this.cinematicTargetLook.z)+o*this.cinematicOrbitSpeed;ue.set(this.cinematicTargetLook.x+Math.sin(n)*this.cinematicOrbitRadius,this.cinematicTargetPos.y,this.cinematicTargetLook.z+Math.cos(n)*this.cinematicOrbitRadius),this.currentPos.lerpVectors(this.cinematicStartPos,ue,s)}else this.currentPos.lerpVectors(this.cinematicStartPos,this.cinematicTargetPos,s);if(this.currentLookAt.lerpVectors(this.cinematicStartLook,this.cinematicTargetLook,s),this.currentFov=B.lerp(this.cinematicStartFov,this.cinematicTargetFov,s),this.camera.position.copy(this.currentPos),this.camera.lookAt(this.currentLookAt),Math.abs(this.camera.fov-this.currentFov)>.02&&(this.camera.fov=this.currentFov,this.camera.updateProjectionMatrix()),this.cinematicElapsed>=this.cinematicDuration+this.cinematicHold){const o=this.cinematicOnComplete;this.cinematicAutoRelease?this.releaseCinematic(.85):this.cinematicOnComplete=void 0,o?.()}}handleMouseMove(t){if(!(!this.enabled||this.cinematicActive||this.menuMode)){if(this.pointerLocked)this.applyLookDelta(t.movementX,t.movementY);else if(this.isDragging){const e=t.clientX-this.lastPointerX,s=t.clientY-this.lastPointerY;this.lastPointerX=t.clientX,this.lastPointerY=t.clientY,this.applyLookDelta(e*1.35,s*1.35)}}}handlePointerDown(t){!this.enabled||this.cinematicActive||this.menuMode||(t.button===0||t.button===2)&&(this.isDragging=!0,this.lastPointerX=t.clientX,this.lastPointerY=t.clientY)}handlePointerUp(){this.isDragging=!1}handleWheel(t){!this.enabled||this.cinematicActive||this.menuMode||(this.preferredDistance=B.clamp(this.preferredDistance+Math.sign(t.deltaY)*.45,this.minDistance,this.maxDistance))}handlePointerLockChange(){this.pointerLocked=document.pointerLockElement===this.domElement,this.pointerLocked||(this.isDragging=!1)}dispose(){window.removeEventListener("mousemove",this.onMouseMoveBound),this.domElement.removeEventListener("pointerdown",this.onPointerDownBound),window.removeEventListener("pointerup",this.onPointerUpBound),this.domElement.removeEventListener("wheel",this.onWheelBound),document.removeEventListener("pointerlockchange",this.onPointerLockChangeBound)}}function wt(a,t,e,s){return B.lerp(a,t,1-Math.exp(-e*s))}class Va{target;callbacks;state="idle";prevState="idle";stateTime=0;elapsed=0;gaitPhase=0;prevGaitPhase=0;footstepCooldown=0;climbPhase=0;stretchY=1;stretchVel=0;targetStretchY=1;blinkTimer=2.4;blinkProgress=-1;doubleBlinkQueued=!1;idleLookTimer=3.2;idleLookYaw=0;idleLookRoll=0;visualY=0;visualPitch=0;visualRoll=0;torsoPitch=0;torsoYaw=0;torsoRoll=0;headPitch=0;headYaw=0;headRoll=0;lArmX=0;lArmY=0;lArmZ=.14;lForearmX=-.18;rArmX=0;rArmY=0;rArmZ=-.14;rForearmX=-.18;lLegX=0;lLegZ=.03;lFootX=0;rLegX=0;rLegZ=-.03;rFootX=0;stitchGlow=0;constructor(t,e={}){this.target=t,this.callbacks=e}setCallbacks(t){this.callbacks=t}getState(){return this.state}triggerSquashStretch(t){this.stretchY=B.clamp(t,.72,1.28),this.stretchVel=(1-this.stretchY)*5}update(t,e){const s=Math.min(Math.max(t,1e-4),.08);this.elapsed+=s,this.footstepCooldown=Math.max(0,this.footstepCooldown-s),e.state!==this.state?(this.prevState=this.state,this.state=e.state,this.stateTime=0,this.onStateEntered(this.state,this.prevState)):this.stateTime+=s;let o=0,i=0,n=0,r=0,l=0,c=0,h=0,u=0,f=0,d=0,m=0,g=.16,b=-.18,v=0,x=0,w=-.16,S=-.18,y=0,P=.03,M=0,R=0,k=-.03,T=0,F=0;this.targetStretchY=1;const D=B.clamp(e.speed/Math.max(e.maxSpeed,.01),0,1.2),L=B.clamp(-e.turnRate*.065,-.22,.22);switch(this.state){case"idle":{const I=Math.sin(this.elapsed*2.15);o=I*.012,this.targetStretchY=1+I*.018,this.idleLookTimer-=s,this.idleLookTimer<=0&&(this.idleLookTimer=2.4+Math.random()*3.2,Math.random()<.65?(this.idleLookYaw=(Math.random()-.5)*.55,this.idleLookRoll=(Math.random()-.5)*.24):(this.idleLookYaw=0,this.idleLookRoll=0)),r=.02+I*.015,u=this.idleLookYaw+Math.sin(this.elapsed*.7)*.05,f=this.idleLookRoll+Math.sin(this.elapsed*1.1)*.03,h=-.03+Math.sin(this.elapsed*1.6)*.02,g=.17+I*.03,w=-.17-I*.03,d=Math.sin(this.elapsed*1.4)*.05,v=-Math.sin(this.elapsed*1.4)*.05,b=-.22,S=-.22;break}case"walk":case"run":{const I=this.state==="run",q=I?10.8+D*2.4:7.2+D*2.6;if(this.prevGaitPhase=this.gaitPhase,this.gaitPhase=(this.gaitPhase+s*q)%(Math.PI*2),this.footstepCooldown<=0){const tt=this.prevGaitPhase<Math.PI*.5&&this.gaitPhase>=Math.PI*.5,it=this.prevGaitPhase<Math.PI*1.5&&this.gaitPhase>=Math.PI*1.5;(tt||it)&&(this.callbacks.onFootstep?.(I),this.footstepCooldown=I?.17:.24)}const et=Math.sin(this.gaitPhase),at=Math.cos(this.gaitPhase),mt=Math.abs(Math.sin(this.gaitPhase)),xt=I?.86:.56,yt=I?.92:.55;o=mt*(I?.095:.048)-(I?.025:.01),i=I?.22:.09,n=L+et*(I?.075:.04),l=-et*(I?.22:.12),r=I?.14:.06,c=-et*(I?.06:.03),h=I?-.22:-.09,u=-l*.55,f=-n*.45,y=et*xt,R=-et*xt,M=Math.max(0,at)*(I?.45:.25),T=Math.max(0,-at)*(I?.45:.25),d=-et*yt,v=et*yt,g=I?.26:.18,w=I?-.26:-.18,b=I?-.68-Math.max(0,et)*.25:-.34,S=I?-.68-Math.max(0,-et)*.25:-.34,this.targetStretchY=1+(mt-.5)*(I?.1:.05);break}case"jump":{const I=B.clamp(e.verticalVelocity/8.5,0,1);this.targetStretchY=1.05+I*.13,i=-.1,r=-.08,h=-.18,d=-1.65,v=-1.55,g=.52,w=-.52,b=-.35,S=-.35,y=-.42,R=.34,M=.4,T=.25;break}case"fall":{const I=B.clamp(-e.verticalVelocity/14,0,1),q=Math.sin(this.elapsed*13);this.targetStretchY=1.02+I*.08,i=.14,r=.08,h=.22,d=-.65+q*.14,v=-.65-q*.14,g=.92+I*.25,w=-.92-I*.25,b=-.25,S=-.25,y=.24+q*.15,R=-.18-q*.15,P=.12,k=-.12;break}case"land":{const I=Math.min(1,this.stateTime/.18),q=Math.sin(I*Math.PI);this.targetStretchY=1-q*.18,o=-q*.08,r=.22*q,h=-.12*q,g=.42,w=-.42,d=.25,v=.25,y=-.28*q,R=-.28*q;break}case"climb":{const I=e.climbVelocityY??0,q=e.climbVelocityX??0,et=Math.hypot(q,I);this.climbPhase+=s*(et*3.1+(et>.1?1.2:0));const at=Math.sin(this.climbPhase);i=-.06,r=-.05,c=at*.14,h=-.26,u=-at*.15,d=-1.95-at*.65,v=-1.95+at*.65,g=.34,w=-.34,b=-.55+at*.2,S=-.55-at*.2,y=-.35+at*.48,R=-.35-at*.48,P=.16,k=-.16;break}case"swing":{const I=B.clamp(e.swingPitch??0,-.75,.75),q=B.clamp(e.swingRoll??0,-.55,.55);i=I*.65,n=q*.6,r=-.12+I*.25,h=-.22,v=-2.85,w=-.18,S=-.12,d=-.55,g=.85,b=-.32,y=.62-I*.45,R=.48-I*.45,M=.45,T=.45,this.targetStretchY=1.07;break}case"stitch":{const I=this.elapsed*6.8,q=Math.sin(I),et=Math.cos(I),at=e.stitchProgress??.5;o=Math.abs(q)*.025,r=.22+et*.05,l=-.12+q*.14,h=.14,u=-q*.12,f=q*.08,v=-1.28+et*.34,x=.28+q*.32,w=-.22+q*.16,S=-.48+et*.22,d=-.95-et*.22,m=-.24,g=.34-q*.14,b=-.62,y=-.12,R=.14,F=.65+.35*Math.sin(I*1.5)+at*.3;break}case"unravel":{const I=B.clamp(e.unravelProgress??0,0,1),q=Math.sin(this.elapsed*2.4);o=.04+I*.12+q*.02,r=-.12-I*.12,h=-.34-I*.15,f=Math.sin(this.elapsed*.9)*.06,d=-.85-I*.55,v=-.85-I*.55,g=.95+I*.28+q*.04,w=-.95-I*.28-q*.04,b=-.15,S=-.15,y=.05,R=-.05,F=.8+I*.6,this.targetStretchY=1+I*.08+q*.015;break}}const j=(this.targetStretchY-this.stretchY)*140-this.stretchVel*15;this.stretchVel+=j*s,this.stretchY=B.clamp(this.stretchY+this.stretchVel*s,.72,1.32);const W=14,_=18;this.visualY=wt(this.visualY,o,_,s),this.visualPitch=wt(this.visualPitch,i,W,s),this.visualRoll=wt(this.visualRoll,n,W,s),this.torsoPitch=wt(this.torsoPitch,r,W,s),this.torsoYaw=wt(this.torsoYaw,l,W,s),this.torsoRoll=wt(this.torsoRoll,c,W,s),this.headPitch=wt(this.headPitch,h,W,s),this.headYaw=wt(this.headYaw,u,W,s),this.headRoll=wt(this.headRoll,f,W,s),this.lArmX=wt(this.lArmX,d,_,s),this.lArmY=wt(this.lArmY,m,W,s),this.lArmZ=wt(this.lArmZ,g,W,s),this.lForearmX=wt(this.lForearmX,b,_,s),this.rArmX=wt(this.rArmX,v,_,s),this.rArmY=wt(this.rArmY,x,W,s),this.rArmZ=wt(this.rArmZ,w,W,s),this.rForearmX=wt(this.rForearmX,S,_,s),this.lLegX=wt(this.lLegX,y,_,s),this.lLegZ=wt(this.lLegZ,P,W,s),this.lFootX=wt(this.lFootX,M,_,s),this.rLegX=wt(this.rLegX,R,_,s),this.rLegZ=wt(this.rLegZ,k,W,s),this.rFootX=wt(this.rFootX,T,_,s),this.stitchGlow=wt(this.stitchGlow,F,10,s);const N=this.target.rig,X=1/Math.sqrt(Math.max(.5,this.stretchY));N.visualRoot.scale.set(X,this.stretchY,X),N.visualRoot.position.y=this.visualY,N.visualRoot.rotation.set(this.visualPitch,0,this.visualRoll),N.torso.rotation.set(this.torsoPitch,this.torsoYaw,this.torsoRoll),N.head.rotation.set(this.headPitch,this.headYaw,this.headRoll),N.crownTuft.rotation.x=-this.visualPitch*.55-Math.sin(this.elapsed*4.2)*.05,N.crownTuft.rotation.z=-this.visualRoll*.65+Math.cos(this.elapsed*3.1)*.04,N.leftArm.rotation.set(this.lArmX,this.lArmY,this.lArmZ),N.leftForearm.rotation.set(this.lForearmX,0,0),N.rightArm.rotation.set(this.rArmX,this.rArmY,this.rArmZ),N.rightForearm.rotation.set(this.rForearmX,0,0),N.leftLeg.rotation.set(this.lLegX,0,this.lLegZ),N.leftFoot.rotation.set(this.lFootX,0,0),N.rightLeg.rotation.set(this.rLegX,0,this.rLegZ),N.rightFoot.rotation.set(this.rFootX,0,0),this.target.setStitchGlow(this.stitchGlow),this.updateBlink(s)}onStateEntered(t,e){t==="jump"?this.triggerSquashStretch(1.22):t==="land"?this.triggerSquashStretch(.78):t==="swing"&&e!=="swing"&&this.triggerSquashStretch(1.14)}updateBlink(t){if(this.state==="unravel"){this.target.setBlink(.68);return}if(this.blinkProgress>=0){if(this.blinkProgress+=t/.15,this.blinkProgress>=1)this.blinkProgress=-1,this.target.setBlink(0),this.doubleBlinkQueued?(this.doubleBlinkQueued=!1,this.blinkTimer=.12):this.blinkTimer=2.6+Math.random()*3.4;else{const e=Math.sin(this.blinkProgress*Math.PI);this.target.setBlink(e)}return}this.blinkTimer-=t,this.blinkTimer<=0&&(this.blinkProgress=0,this.doubleBlinkQueued=Math.random()<.22),this.target.setBlink(0)}}const _t=.36,xs=1.36,fi=.45,lo=5.4,Ps=8.8,Wa=7.4,_a=36,Na=30,Ua=15,co=24.5,gi=9.85,Ha=.14,Oa=.14,Ya=.68,Ts=152,Xa=-6.5,ho=18,ks=6,Je=28,Ce=new p,As=new p,Ot=new p,ze=new p,vi=new p,ve=new p,uo=new p,Ee=new p,po=new p,te=new p,Fs=new p,wi=new p(0,1,0);function Rs(a,t){let e=(t-a+Math.PI)%(Math.PI*2)-Math.PI;return e<-Math.PI&&(e+=Math.PI*2),e}function qa(a,t){const e=t+1,s=(a+1)*e,o=new Float32Array(s*3),i=new Float32Array(s*3),n=new Float32Array(s*2);for(let c=0;c<=a;c++){const h=c/a;for(let u=0;u<=t;u++){const f=c*e+u;n[f*2]=u/t,n[f*2+1]=h*6}}const r=[];for(let c=0;c<a;c++)for(let h=0;h<t;h++){const u=c*e+h,f=(c+1)*e+h,d=(c+1)*e+(h+1),m=c*e+(h+1);r.push(u,f,m),r.push(f,d,m)}const l=new Gt;return l.setAttribute("position",new St(o,3)),l.setAttribute("normal",new St(i,3)),l.setAttribute("uv",new St(n,2)),l.setIndex(r),l}class Za{model;animator;position=new p(0,5.6,98);velocity=new p;camera;scene;callbacks;yaw=Math.PI;turnRate=0;grounded=!1;running=!1;standingOnCollider=!1;currentSurface="wool";coyoteTimer=0;jumpBufferTimer=0;landAnimTimer=0;airTime=0;controlEnabled=!0;climbing=!1;climbCollider=null;climbNormal=new p(0,0,1);climbCooldown=0;climbVelX=0;climbVelY=0;availableGrapple=null;activeGrapple=null;ropeLength=6;ropeVibration=0;ropeTime=0;ropeGeo;ropeMat;ropeMesh;isStitching=!1;stitchProgress=0;stitchLookTarget=null;forcedAnimState=null;forcedUnravelProgress=0;lastSafePos=new p(0,5.6,98);recoveryCooldown=0;puffTimer=0;puffOrigin=new p;puffVelocities=[];puffGeo;puffMat;puffPoints;keys=new Set;jumpHeld=!1;prevTouchJump=!1;prevTouchInteract=!1;prevTouchGrapple=!1;pointerDownPos={x:0,y:0,time:0};touchInput={moveX:0,moveY:0,lookDeltaX:0,lookDeltaY:0,jump:!1,sprint:!1,interact:!1,grapple:!1};onKeyDownBound;onKeyUpBound;onMouseDownBound;onMouseUpBound;onContextMenuBound;onBlurBound;constructor(t,e,s,o,i={}){this.model=t,this.camera=e,this.scene=s,this.callbacks=i,this.animator=new Va(t,{onFootstep:r=>{this.callbacks.onFootstep?.(this.currentSurface,r)}}),this.ropeGeo=qa(ho,ks),this.ropeMat=o?Ns(o,{color:"#c82422",sheenColor:"#f28c78",emissive:"#6e1612",emissiveIntensity:.32,repeat:[1,8],colorChannel:"always"}):new re({color:"#c82422",emissive:"#6e1612",emissiveIntensity:.3,roughness:.85}),this.ropeMesh=new A(this.ropeGeo,this.ropeMat),this.ropeMesh.name="StitchGrappleYarnRope",this.ropeMesh.visible=!1,this.ropeMesh.castShadow=!0,this.ropeMesh.frustumCulled=!1,o&&Lt(this.ropeMesh,{color:"#cc2820",rimColor:"#ffd478",length:.015,layers:3,density:1.35,opacity:.65,colorChannel:"always"}),this.scene.add(this.ropeMesh);const n=new Float32Array(Je*3);for(let r=0;r<Je;r++){const l=r/Je*Math.PI*2,c=(Math.random()-.25)*Math.PI*.7,h=1.8+Math.random()*2.8;this.puffVelocities.push(new p(Math.cos(l)*Math.cos(c)*h,Math.abs(Math.sin(c))*h+1.2,Math.sin(l)*Math.cos(c)*h))}this.puffGeo=new Gt,this.puffGeo.setAttribute("position",new St(n,3)),this.puffMat=new So({color:"#f24c41",size:.22,transparent:!0,opacity:0,depthWrite:!1}),this.puffPoints=new qs(this.puffGeo,this.puffMat),this.puffPoints.visible=!1,this.puffPoints.frustumCulled=!1,this.scene.add(this.puffPoints),this.model.root.position.copy(this.position),this.model.root.rotation.y=this.yaw,ms(this.position),this.onKeyDownBound=this.handleKeyDown.bind(this),this.onKeyUpBound=this.handleKeyUp.bind(this),this.onMouseDownBound=this.handleMouseDown.bind(this),this.onMouseUpBound=this.handleMouseUp.bind(this),this.onContextMenuBound=r=>{this.controlEnabled&&this.activeGrapple&&r.preventDefault()},this.onBlurBound=this.clearInputs.bind(this),window.addEventListener("keydown",this.onKeyDownBound),window.addEventListener("keyup",this.onKeyUpBound),window.addEventListener("mousedown",this.onMouseDownBound),window.addEventListener("mouseup",this.onMouseUpBound),window.addEventListener("contextmenu",this.onContextMenuBound),window.addEventListener("blur",this.onBlurBound)}setCallbacks(t){this.callbacks=t}getPosition(t=new p){return t.copy(this.position)}getVelocity(t=new p){return t.copy(this.velocity)}getYaw(){return this.yaw}isGrounded(){return this.grounded}isRunning(){return this.running}isSwinging(){return this.activeGrapple!==null}isClimbing(){return this.climbing}getAvailableGrapplePoint(){return this.availableGrapple}getActiveGrapplePoint(){return this.activeGrapple}isInteractHeld(){return this.controlEnabled&&(this.keys.has("KeyE")||this.touchInput.interact)}setControlEnabled(t){this.controlEnabled=t,t||(this.clearInputs(),this.activeGrapple&&this.releaseGrapple(!1),this.climbing=!1,this.climbCollider=null)}setTouchInput(t){Object.assign(this.touchInput,t),(t.lookDeltaX||t.lookDeltaY)&&(this.camera.applyLookDelta(t.lookDeltaX??0,t.lookDeltaY??0),this.touchInput.lookDeltaX=0,this.touchInput.lookDeltaY=0),this.touchInput.jump&&!this.prevTouchJump&&this.onJumpPressed(),this.prevTouchJump=this.touchInput.jump,this.touchInput.interact&&!this.prevTouchInteract&&this.controlEnabled&&this.callbacks.onInteractPress?.(),this.prevTouchInteract=this.touchInput.interact,this.touchInput.grapple&&!this.prevTouchGrapple&&this.controlEnabled&&(this.activeGrapple?this.releaseGrapple(!0):this.tryGrapple()),this.prevTouchGrapple=this.touchInput.grapple}setStitchingState(t,e=0,s){this.isStitching=t,this.stitchProgress=e,t&&s?this.stitchLookTarget=s.clone():t||(this.stitchLookTarget=null)}setForcedAnimState(t,e=0){this.forcedAnimState=t,this.forcedUnravelProgress=e}teleport(t,e,s,o){this.releaseGrapple(!1),this.climbing=!1,this.climbCollider=null,this.position.set(t,e,s),this.velocity.set(0,0,0),o!==void 0&&(this.yaw=o),this.lastSafePos.set(t,e,s),this.grounded=!1,this.coyoteTimer=0,this.jumpBufferTimer=0,this.model.root.position.copy(this.position),this.model.root.rotation.y=this.yaw,this.model.resetSimulation(),ms(this.position),this.camera.snapToTarget(this.position)}tryGrapple(){if(!this.controlEnabled||!this.availableGrapple||this.activeGrapple)return!1;this.activeGrapple=this.availableGrapple,this.climbing=!1,this.climbCollider=null,this.grounded=!1;const e=this.model.getStitchHandWorldPosition(vi).distanceTo(this.activeGrapple.position);return this.ropeLength=B.clamp(e*.96,2.6,Math.max(4.5,this.activeGrapple.maxRange*.96)),this.ropeVibration=1,this.ropeTime=0,this.ropeMesh.visible=!0,this.velocity.y<2.2&&(this.velocity.y=Math.max(this.velocity.y+3.4,3)),this.callbacks.onGrappleLatch?.(this.activeGrapple),!0}releaseGrapple(t=!1){this.activeGrapple&&(this.activeGrapple=null,this.ropeMesh.visible=!1,t&&(Math.hypot(this.velocity.x,this.velocity.z)>.4?(this.velocity.x*=1.25,this.velocity.z*=1.25):(this.camera.getForwardXZ(Ce),this.velocity.x+=Ce.x*4.5,this.velocity.z+=Ce.z*4.5),this.velocity.y=Math.max(this.velocity.y+5.2,9.4),this.animator.triggerSquashStretch(1.24),this.callbacks.onJump?.()),this.callbacks.onGrappleRelease?.())}update(t,e,s,o){const i=Math.min(Math.max(t,.001),.05);this.climbCooldown=Math.max(0,this.climbCooldown-i),this.recoveryCooldown=Math.max(0,this.recoveryCooldown-i),this.landAnimTimer=Math.max(0,this.landAnimTimer-i),this.jumpBufferTimer=Math.max(0,this.jumpBufferTimer-i),this.availableGrapple=this.controlEnabled?this.findBestGrapplePoint(o):null;const n=this.readMoveInput();if(this.forcedAnimState!==null){this.velocity.set(0,0,0),this.running=!1,this.model.root.position.copy(this.position),this.model.root.rotation.y=this.yaw,this.animator.update(i,{state:this.forcedAnimState,speed:0,maxSpeed:Ps,verticalVelocity:0,grounded:!0,turnRate:0,unravelProgress:this.forcedUnravelProgress}),this.model.updatePhysics(i,this.velocity,e),ms(this.position),this.updatePuffParticles(i);return}if(this.isStitching){const u=1-Math.exp(-16*i);if(this.velocity.x=B.lerp(this.velocity.x,0,u),this.velocity.z=B.lerp(this.velocity.z,0,u),this.velocity.y-=co*i,this.position.addScaledVector(this.velocity,i),this.resolveGroundAndColliders(e,s,i),this.stitchLookTarget){const f=Math.atan2(this.stitchLookTarget.x-this.position.x,this.stitchLookTarget.z-this.position.z),d=Rs(this.yaw,f);this.yaw+=d*(1-Math.exp(-12*i))}this.running=!1}else this.activeGrapple?this.updateSwingPhysics(i,n,e,s):this.climbing&&this.climbCollider?this.updateClimbPhysics(i,n,e,s):this.updateLocomotionPhysics(i,n,e,s);this.checkSafeRecovery(e),this.model.root.position.copy(this.position),this.model.root.rotation.y=this.yaw,ms(this.position);const r=this.resolveAnimState(),l=Math.hypot(this.velocity.x,this.velocity.z);let c=0,h=0;if(this.activeGrapple){const u=Math.sin(this.yaw),f=Math.cos(this.yaw),d=Math.cos(this.yaw),m=-Math.sin(this.yaw),g=this.velocity.x*u+this.velocity.z*f,b=this.velocity.x*d+this.velocity.z*m;c=B.clamp(g*.055,-.65,.65),h=B.clamp(-b*.05,-.45,.45)}this.animator.update(i,{state:r,speed:l,maxSpeed:this.running?Ps:lo,verticalVelocity:this.velocity.y,grounded:this.grounded,turnRate:this.turnRate,climbVelocityX:this.climbVelX,climbVelocityY:this.climbVelY,swingPitch:c,swingRoll:h,stitchProgress:this.stitchProgress}),this.model.updatePhysics(i,this.velocity,e),this.activeGrapple&&this.updateRopeVisual(i),this.updatePuffParticles(i)}readMoveInput(){if(!this.controlEnabled)return{x:0,y:0,sprint:!1};let t=0,e=0;(this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(e+=1),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(e-=1),(this.keys.has("KeyD")||this.keys.has("ArrowRight"))&&(t+=1),(this.keys.has("KeyA")||this.keys.has("ArrowLeft"))&&(t-=1),(Math.abs(this.touchInput.moveX)>.04||Math.abs(this.touchInput.moveY)>.04)&&(t+=this.touchInput.moveX,e+=this.touchInput.moveY);const s=Math.hypot(t,e);s>1&&(t/=s,e/=s);const o=this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||this.touchInput.sprint;return{x:t,y:e,sprint:o}}updateLocomotionPhysics(t,e,s,o){const i=Math.hypot(e.x,e.y);this.running=i>.25&&e.sprint,this.camera.getForwardXZ(Ce),this.camera.getRightXZ(As),Ot.set(0,0,0).addScaledVector(Ce,e.y).addScaledVector(As,e.x);const n=Ot.length();n>1e-4&&Ot.divideScalar(n);const r=this.grounded?this.running?Ps:lo:Math.max(Wa,this.running?Ps*.92:lo),l=Ot.x*r*Math.min(1,i),c=Ot.z*r*Math.min(1,i),h=this.grounded?i>.05?_a:Na:i>.05?Ua:2.2,u=1-Math.exp(-h*t);this.velocity.x=B.lerp(this.velocity.x,l,u),this.velocity.z=B.lerp(this.velocity.z,c,u);const f=Math.hypot(this.velocity.x,this.velocity.z);if(i>.08&&f>.2){const g=Math.atan2(Ot.x,Ot.z),v=Rs(this.yaw,g)*(1-Math.exp(-13.5*t));this.turnRate=v/t,this.yaw+=v}else this.turnRate=B.lerp(this.turnRate,0,1-Math.exp(-10*t));this.grounded?(this.coyoteTimer=Ha,this.airTime=0):(this.coyoteTimer=Math.max(0,this.coyoteTimer-t),this.airTime+=t),this.jumpBufferTimer>0&&this.coyoteTimer>0&&(this.velocity.y=gi,this.grounded=!1,this.standingOnCollider=!1,this.coyoteTimer=0,this.jumpBufferTimer=0,this.callbacks.onJump?.());const d=!this.grounded&&this.velocity.y>0&&!this.jumpHeld&&!this.touchInput.jump?1.55:1;this.velocity.y-=co*d*t,this.velocity.y=Math.max(this.velocity.y,-28),this.grounded&&!this.standingOnCollider&&(s.getNormalAt(this.position.x,this.position.z,ze),ze.y<Ya&&(this.velocity.x+=ze.x*16*t,this.velocity.z+=ze.z*16*t)),this.position.x+=this.velocity.x*t,this.position.y+=this.velocity.y*t,this.position.z+=this.velocity.z*t;const m=this.resolveGroundAndColliders(s,o,t);m&&this.climbCooldown<=0&&i>.2&&Ot.dot(m.normal)<-.35&&(this.climbing=!0,this.climbCollider=m.collider,this.climbNormal.copy(m.normal),this.velocity.set(0,0,0),this.grounded=!1,this.yaw=Math.atan2(-this.climbNormal.x,-this.climbNormal.z))}updateClimbPhysics(t,e,s,o){const i=this.climbCollider;if(!i||!i.active){this.climbing=!1,this.climbCollider=null;return}if(this.jumpBufferTimer>0){this.jumpBufferTimer=0,this.climbing=!1,this.climbCollider=null,this.climbCooldown=.35,this.velocity.set(this.climbNormal.x*5.2,gi*.92,this.climbNormal.z*5.2),this.callbacks.onJump?.();return}const n=e.sprint?4.4:3.3,r=2.4;te.crossVectors(wi,this.climbNormal).normalize(),this.climbVelY=e.y*n,this.climbVelX=e.x*r,this.position.y+=this.climbVelY*t,this.position.addScaledVector(te,this.climbVelX*t);const l=i.box;Math.abs(this.climbNormal.z)>Math.abs(this.climbNormal.x)?(this.position.x=B.clamp(this.position.x,l.min.x+.15,l.max.x-.15),this.position.z=this.climbNormal.z>0?l.max.z+_t:l.min.z-_t):(this.position.z=B.clamp(this.position.z,l.min.z+.15,l.max.z-.15),this.position.x=this.climbNormal.x>0?l.max.x+_t:l.min.x-_t);const c=Math.atan2(-this.climbNormal.x,-this.climbNormal.z);if(this.yaw+=Rs(this.yaw,c)*(1-Math.exp(-16*t)),this.position.y>=l.max.y-.25&&e.y>.1){this.climbing=!1,this.climbCollider=null,this.climbCooldown=.4,this.position.y=l.max.y+.08,this.position.addScaledVector(this.climbNormal,-.58),this.velocity.set(-this.climbNormal.x*2.5,3.8,-this.climbNormal.z*2.5),this.animator.triggerSquashStretch(1.16);return}const h=s.getHeightAt(this.position.x,this.position.z);this.position.y<=h+.06&&e.y<-.1&&(this.climbing=!1,this.climbCollider=null,this.climbCooldown=.3,this.position.y=h,this.grounded=!0,this.resolveGroundAndColliders(s,o,t))}updateSwingPhysics(t,e,s,o){const i=this.activeGrapple;if(this.ropeTime+=t,this.ropeVibration=Math.max(0,this.ropeVibration-t*2.6),this.jumpBufferTimer>0){this.jumpBufferTimer=0,this.releaseGrapple(!0);return}if(this.camera.getForwardXZ(Ce),this.camera.getRightXZ(As),Ot.set(0,0,0).addScaledVector(Ce,e.y).addScaledVector(As,e.x),Ot.lengthSq()>1e-4){Ot.normalize();const m=e.sprint?19.5:15.5;this.velocity.x+=Ot.x*m*t,this.velocity.z+=Ot.z*m*t}const n=3,r=s.getHeightAt(this.position.x,this.position.z);this.position.y<r+1.1&&this.ropeLength>n&&(this.ropeLength=Math.max(n,this.ropeLength-t*3.5)),this.velocity.y-=co*.92*t;const l=Math.exp(-.35*t);this.velocity.multiplyScalar(l);const c=19;this.velocity.lengthSq()>c*c&&this.velocity.setLength(c),this.position.addScaledVector(this.velocity,t);const h=this.position.y+1.15;ve.set(this.position.x-i.position.x,h-i.position.y,this.position.z-i.position.z);const u=ve.length();if(u>this.ropeLength&&u>1e-4){ve.divideScalar(u),this.position.x=i.position.x+ve.x*this.ropeLength,this.position.y=i.position.y+ve.y*this.ropeLength-1.15,this.position.z=i.position.z+ve.z*this.ropeLength;const m=this.velocity.dot(ve);m>0&&this.velocity.addScaledVector(ve,-m)}if(Math.hypot(this.velocity.x,this.velocity.z)>.6){const m=Math.atan2(this.velocity.x,this.velocity.z),g=Rs(this.yaw,m);this.yaw+=g*(1-Math.exp(-8.5*t))}const d=s.getHeightAt(this.position.x,this.position.z);this.position.y<d+.15&&(this.position.y=d+.15,this.velocity.y<0&&(this.velocity.y=0)),this.resolveHorizontalCollidersOnly(o),this.grounded=!1}resolveHorizontalCollidersOnly(t){for(let e=0;e<t.length;e++){const s=t[e];if(!s.active)continue;const o=s.box;if(this.position.y+xs<=o.min.y||this.position.y>=o.max.y)continue;const i=B.clamp(this.position.x,o.min.x,o.max.x),n=B.clamp(this.position.z,o.min.z,o.max.z),r=this.position.x-i,l=this.position.z-n,c=r*r+l*l;if(c<_t*_t&&c>1e-6){const h=Math.sqrt(c),u=_t-h;this.position.x+=r/h*u,this.position.z+=l/h*u}}}resolveGroundAndColliders(t,e,s){const o=this.grounded,i=-this.velocity.y;let n=null,r=t.getHeightAt(this.position.x,this.position.z),l=t.isWaterAt(this.position.x,this.position.z)?"water":"wool",c=!1;for(let u=0;u<e.length;u++){const f=e[u];if(!f.active)continue;const d=f.box;if(this.position.x+_t<=d.min.x||this.position.x-_t>=d.max.x||this.position.z+_t<=d.min.z||this.position.z-_t>=d.max.z)continue;if(f.walkable!==!1&&this.position.y>=d.max.y-fi&&this.position.y<=d.max.y+.55&&this.velocity.y<=1.2){d.max.y>r&&(r=d.max.y,l=f.surface??"wood",c=!0);continue}if(this.velocity.y>0&&this.position.y+xs>d.min.y&&this.position.y<d.min.y){this.position.y=d.min.y-xs,this.velocity.y=0;continue}if(this.position.y+xs>d.min.y+.05&&this.position.y<d.max.y-fi){const g=this.position.x+_t-d.min.x,b=d.max.x-(this.position.x-_t),v=this.position.z+_t-d.min.z,x=d.max.z-(this.position.z-_t),w=Math.min(g,b,v,x);let S=0,y=0;w===g?(this.position.x-=g,S=-1,this.velocity.x>0&&(this.velocity.x=0)):w===b?(this.position.x+=b,S=1,this.velocity.x<0&&(this.velocity.x=0)):w===v?(this.position.z-=v,y=-1,this.velocity.z>0&&(this.velocity.z=0)):(this.position.z+=x,y=1,this.velocity.z<0&&(this.velocity.z=0)),f.climbable&&(n={collider:f,normal:new p(S,0,y)})}}c||(r=Math.max(r,t.getHeightAt(this.position.x,this.position.z)));const h=o&&this.velocity.y<=0?.34:.04;return this.position.y<=r+h&&this.velocity.y<=.6?(this.position.y=r,this.velocity.y=0,this.grounded=!0,this.standingOnCollider=c,this.currentSurface=l,!o&&this.airTime>.14&&i>3.2&&(this.landAnimTimer=.16,this.callbacks.onLand?.(i)),!t.isWaterAt(this.position.x,this.position.z)&&Math.abs(this.position.x)<Ts-4&&Math.abs(this.position.z)<Ts-4&&(t.getNormalAt(this.position.x,this.position.z,ze),(c||ze.y>=.78)&&this.lastSafePos.copy(this.position))):(this.grounded=!1,this.standingOnCollider=!1),n}checkSafeRecovery(t){if(this.recoveryCooldown>0)return;const e=Math.abs(this.position.x)>Ts+4||Math.abs(this.position.z)>Ts+4,s=this.position.y<Xa,o=!this.standingOnCollider&&!this.activeGrapple&&t.isWaterAt(this.position.x,this.position.z)&&this.position.y<2.25;(e||s||o)&&(this.recoveryCooldown=1,this.releaseGrapple(!1),this.climbing=!1,this.climbCollider=null,this.position.set(this.lastSafePos.x,this.lastSafePos.y+1.05,this.lastSafePos.z),this.velocity.set(0,2.2,0),this.grounded=!1,this.model.root.position.copy(this.position),this.model.resetSimulation(),this.triggerYarnPuff(this.position),this.callbacks.onJump?.())}triggerYarnPuff(t){this.puffOrigin.copy(t),this.puffTimer=.85,this.puffPoints.visible=!0;const e=this.puffGeo.attributes.position;for(let s=0;s<Je;s++)e.setXYZ(s,t.x,t.y+.65,t.z);e.needsUpdate=!0}updatePuffParticles(t){if(this.puffTimer<=0){this.puffPoints.visible=!1;return}this.puffTimer=Math.max(0,this.puffTimer-t);const e=.85-this.puffTimer,s=this.puffGeo.attributes.position;for(let o=0;o<Je;o++){const i=this.puffVelocities[o];s.setXYZ(o,this.puffOrigin.x+i.x*e,this.puffOrigin.y+.65+i.y*e-2.6*e*e,this.puffOrigin.z+i.z*e)}s.needsUpdate=!0,this.puffMat.opacity=B.clamp(this.puffTimer/.85,0,1)*.9}findBestGrapplePoint(t){if(t.length===0)return null;this.camera.getForwardXZ(uo);let e=null,s=1/0;for(let o=0;o<t.length;o++){const i=t[o],n=i.position.x-this.position.x,r=i.position.y-(this.position.y+1.1),l=i.position.z-this.position.z,c=Math.hypot(n,r,l);if(c>i.maxRange||c<2.2||r<-1)continue;const h=Math.hypot(n,l)||1,u=n/h*uo.x+l/h*uo.z;if(u<-.15)continue;const f=c*(1.35-u*.55);f<s&&(s=f,e=i)}return e}updateRopeVisual(t){if(!this.activeGrapple)return;const e=this.model.getStitchHandWorldPosition(vi),s=this.activeGrapple.position,o=e.distanceTo(s),i=Math.max(0,this.ropeLength-o),n=Math.min(1.1,i*.55+.08),r=this.ropeVibration*.16,l=this.ropeGeo.attributes.position,c=this.ropeGeo.attributes.normal,h=ks+1;po.subVectors(s,e).normalize(),te.crossVectors(po,wi),te.lengthSq()<1e-4?te.set(1,0,0):te.normalize(),Fs.crossVectors(te,po).normalize();for(let u=0;u<=ho;u++){const f=u/ho,d=Math.sin(f*Math.PI),m=Math.sin(f*Math.PI*3+this.ropeTime*34)*r*d;Ee.lerpVectors(e,s,f),Ee.y-=d*n,Ee.addScaledVector(te,m);const g=.026+(1-d)*.008;for(let b=0;b<=ks;b++){const v=b/ks*Math.PI*2,x=Math.cos(v),w=Math.sin(v),S=te.x*x+Fs.x*w,y=te.y*x+Fs.y*w,P=te.z*x+Fs.z*w,M=u*h+b;l.setXYZ(M,Ee.x+S*g,Ee.y+y*g,Ee.z+P*g),c.setXYZ(M,S,y,P)}}l.needsUpdate=!0,c.needsUpdate=!0}resolveAnimState(){if(this.forcedAnimState)return this.forcedAnimState;if(this.isStitching)return"stitch";if(this.activeGrapple)return"swing";if(this.climbing)return"climb";if(!this.grounded)return this.velocity.y>.6?"jump":"fall";if(this.landAnimTimer>0)return"land";const t=Math.hypot(this.velocity.x,this.velocity.z);return t>.45?this.running&&t>5.8?"run":"walk":"idle"}onJumpPressed(){!this.controlEnabled||this.isStitching||(this.jumpBufferTimer=Oa)}handleKeyDown(t){t.target instanceof HTMLInputElement||t.target instanceof HTMLTextAreaElement||(this.keys.add(t.code),this.controlEnabled&&(t.code==="Space"?(t.repeat||(this.jumpHeld=!0,this.onJumpPressed()),t.preventDefault()):t.code==="KeyE"&&!t.repeat&&this.callbacks.onInteractPress?.()))}handleKeyUp(t){this.keys.delete(t.code),t.code==="Space"&&(this.jumpHeld=!1)}handleMouseDown(t){this.controlEnabled&&(t.target instanceof HTMLElement&&t.target.closest("#ui-root")||(t.button===0?(this.pointerDownPos={x:t.clientX,y:t.clientY,time:performance.now()},this.camera.isPointerLocked()&&this.handlePrimaryClick()):t.button===2&&this.activeGrapple&&this.releaseGrapple(!1)))}handleMouseUp(t){if(this.controlEnabled&&t.button===0&&!this.camera.isPointerLocked()){if(t.target instanceof HTMLElement&&t.target.closest("#ui-root"))return;const e=Math.hypot(t.clientX-this.pointerDownPos.x,t.clientY-this.pointerDownPos.y),s=performance.now()-this.pointerDownPos.time;e<8&&s<350&&this.handlePrimaryClick()}}handlePrimaryClick(){if(this.activeGrapple)return;!this.callbacks.onPrimaryAction?.()&&this.availableGrapple&&this.tryGrapple()}clearInputs(){this.keys.clear(),this.jumpHeld=!1,this.touchInput.moveX=0,this.touchInput.moveY=0,this.touchInput.jump=!1,this.touchInput.sprint=!1,this.touchInput.interact=!1,this.touchInput.grapple=!1}dispose(){window.removeEventListener("keydown",this.onKeyDownBound),window.removeEventListener("keyup",this.onKeyUpBound),window.removeEventListener("mousedown",this.onMouseDownBound),window.removeEventListener("mouseup",this.onMouseUpBound),window.removeEventListener("contextmenu",this.onContextMenuBound),window.removeEventListener("blur",this.onBlurBound),this.ropeGeo.dispose(),this.ropeMat.dispose(),this.ropeMesh.removeFromParent(),this.puffGeo.dispose(),this.puffMat.dispose(),this.puffPoints.removeFromParent()}}const C={G1:49,A1:55,B1:61.74,D2:73.42,G2:98,A2:110,B2:123.47,D3:146.83,E3:164.81,Fs3:185,G3:196,A3:220,B3:246.94,Cs4:277.18,D4:293.66,E4:329.63,Fs4:369.99,G4:392,A4:440,B4:493.88,Cs5:554.37,D5:587.33,E5:659.25,Fs5:739.99,A5:880,B5:987.77,Cs6:1108.73,D6:1174.66,E6:1318.51,Fs6:1479.98,A6:1760},yi=[{bass:C.D2,pad:[C.D3,C.A3,C.Fs4],piano:[C.D4,C.Fs4,C.A4,C.E5,C.Fs5],flute:[C.Fs5,C.E5,C.D5,C.A4],harp:[C.D4,C.Fs4,C.A4,C.D5,C.E5,C.Fs5,C.A5],bells:[C.A5,C.Fs5,C.D6,C.E6]},{bass:C.B1,pad:[C.B2,C.Fs3,C.D4],piano:[C.B3,C.D4,C.Fs4,C.A4,C.D5],flute:[C.D5,C.Cs5,C.B4,C.A4],harp:[C.B3,C.D4,C.Fs4,C.A4,C.B4,C.D5,C.Fs5],bells:[C.Fs5,C.D5,C.B5,C.A5]},{bass:C.G1,pad:[C.G2,C.D3,C.B3],piano:[C.G3,C.B3,C.D4,C.Fs4,C.A4,C.Cs5],flute:[C.B4,C.Cs5,C.D5,C.Fs5],harp:[C.G3,C.B3,C.D4,C.Fs4,C.A4,C.B4,C.D5],bells:[C.D5,C.B5,C.Fs5,C.Cs6]},{bass:C.A1,pad:[C.A2,C.E3,C.Cs4],piano:[C.A3,C.Cs4,C.E4,C.Fs4,C.B4,C.E5],flute:[C.E5,C.D5,C.Cs5,C.B4],harp:[C.A3,C.Cs4,C.E4,C.A4,C.B4,C.Cs5,C.E5],bells:[C.E5,C.Cs6,C.A5,C.B5]}],mo=[C.D4,C.E4,C.Fs4,C.A4,C.B4,C.D5,C.E5,C.Fs5,C.A5];class $a{ctx=null;unlocked=!1;disposed=!1;masterGain=null;musicGain=null;sfxGain=null;musicFilter=null;reverbNode=null;reverbReturn=null;delayNode=null;delayFeedback=null;delayReturn=null;layerGains={base:null,green:null,blue:null,yellow:null,finale:null};windGain=null;windFilter=null;waterfallGain=null;waterfallFilter=null;waterfallPanner=null;waterfallPos=new p(88,14,20);whiteNoiseBuf=null;pinkNoiseBuf=null;masterVolume=.8;musicVolume=.7;sfxVolume=.85;musicEnabled=!0;unlockedLayers={red:!1,green:!1,blue:!1,yellow:!1};stepTimer=0;stepDuration=.44;currentStep=0;currentBar=0;currentBiome="valley";finaleActive=!1;finaleTime=0;lastFinalePhase=-1;padCycleTimer=0;lastStitchTickTime=0;lastUnravelTickTime=0;windLfoPhase=0;handleUserGesture=()=>{this.unlock()};constructor(t){t&&(this.masterVolume=t.masterVolume,this.musicVolume=t.musicVolume,this.sfxVolume=t.sfxVolume),typeof window<"u"&&(window.addEventListener("pointerdown",this.handleUserGesture,{passive:!0}),window.addEventListener("keydown",this.handleUserGesture,{passive:!0}),window.addEventListener("touchstart",this.handleUserGesture,{passive:!0}))}unlock(){if(!this.disposed){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;try{this.ctx=new t,this.buildAudioGraph()}catch{return}}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx&&this.ctx.state==="running"&&!this.unlocked&&(this.unlocked=!0,this.removeGestureListeners(),this.applyLayerTargets(1.8))}}isUnlocked(){return this.unlocked&&!!this.ctx&&this.ctx.state==="running"}removeGestureListeners(){typeof window<"u"&&(window.removeEventListener("pointerdown",this.handleUserGesture),window.removeEventListener("keydown",this.handleUserGesture),window.removeEventListener("touchstart",this.handleUserGesture))}buildAudioGraph(){const t=this.ctx;if(!t)return;const e=t.createDynamicsCompressor();e.threshold.value=-14,e.knee.value=18,e.ratio.value=3.5,e.attack.value=.012,e.release.value=.18,this.masterGain=t.createGain(),this.masterGain.gain.value=this.clampVolume(this.masterVolume),this.musicGain=t.createGain(),this.musicGain.gain.value=this.clampVolume(this.musicVolume)*.72,this.sfxGain=t.createGain(),this.sfxGain.gain.value=this.clampVolume(this.sfxVolume),this.musicFilter=t.createBiquadFilter(),this.musicFilter.type="lowpass",this.musicFilter.frequency.value=6200,this.musicFilter.Q.value=.5,this.reverbNode=t.createConvolver(),this.reverbNode.buffer=this.createImpulseResponse(t,2.7,2.4),this.reverbReturn=t.createGain(),this.reverbReturn.gain.value=.42,this.delayNode=t.createDelay(1.2),this.delayNode.delayTime.value=.44,this.delayFeedback=t.createGain(),this.delayFeedback.gain.value=.28,this.delayReturn=t.createGain(),this.delayReturn.gain.value=.2;const s=t.createBiquadFilter();s.type="lowpass",s.frequency.value=2400,this.delayNode.connect(s),s.connect(this.delayFeedback),this.delayFeedback.connect(this.delayNode),s.connect(this.delayReturn);const o=["base","green","blue","yellow","finale"];for(const i of o){const n=t.createGain();n.gain.value=i==="base"?.85:1e-4,n.connect(this.musicFilter),this.layerGains[i]=n}this.musicFilter.connect(this.musicGain),this.musicFilter.connect(this.reverbNode),this.musicFilter.connect(this.delayNode),this.reverbNode.connect(this.reverbReturn),this.reverbReturn.connect(this.musicGain),this.delayReturn.connect(this.musicGain),this.musicGain.connect(this.masterGain),this.sfxGain.connect(this.masterGain),this.masterGain.connect(e),e.connect(t.destination),this.whiteNoiseBuf=this.createNoiseBuffer(t,2,!1),this.pinkNoiseBuf=this.createNoiseBuffer(t,3,!0),this.initAmbientLoops(t)}createImpulseResponse(t,e,s){const o=t.sampleRate,i=Math.floor(o*e),n=t.createBuffer(2,i,o);for(let r=0;r<2;r++){const l=n.getChannelData(r);let c=0;for(let h=0;h<i;h++){const u=h/i,f=Math.pow(1-u,s),d=Math.random()*2-1,m=.25+(1-u)*.45;c=c+m*(d-c),l[h]=c*f*.55}}return n}createNoiseBuffer(t,e,s){const o=Math.floor(t.sampleRate*e),i=t.createBuffer(1,o,t.sampleRate),n=i.getChannelData(0);if(!s){for(let m=0;m<o;m++)n[m]=Math.random()*2-1;return i}let r=0,l=0,c=0,h=0,u=0,f=0,d=0;for(let m=0;m<o;m++){const g=Math.random()*2-1;r=.99886*r+g*.0555179,l=.99332*l+g*.0750759,c=.969*c+g*.153852,h=.8665*h+g*.3104856,u=.55*u+g*.5329522,f=-.7616*f-g*.016898,n[m]=(r+l+c+h+u+f+d+g*.5362)*.09,d=g*.115926}return i}initAmbientLoops(t){if(!this.pinkNoiseBuf||!this.sfxGain)return;const e=t.createBufferSource();e.buffer=this.pinkNoiseBuf,e.loop=!0,this.windFilter=t.createBiquadFilter(),this.windFilter.type="bandpass",this.windFilter.frequency.value=380,this.windFilter.Q.value=1.6,this.windGain=t.createGain(),this.windGain.gain.value=.045,e.connect(this.windFilter),this.windFilter.connect(this.windGain),this.windGain.connect(this.sfxGain),e.start();const s=t.createBufferSource();s.buffer=this.pinkNoiseBuf,s.loop=!0,this.waterfallFilter=t.createBiquadFilter(),this.waterfallFilter.type="bandpass",this.waterfallFilter.frequency.value=620,this.waterfallFilter.Q.value=.7,this.waterfallGain=t.createGain(),this.waterfallGain.gain.value=.08,this.waterfallPanner=t.createPanner(),this.waterfallPanner.panningModel="HRTF",this.waterfallPanner.distanceModel="inverse",this.waterfallPanner.refDistance=14,this.waterfallPanner.maxDistance=120,this.waterfallPanner.rolloffFactor=1.3,this.setPannerPosition(this.waterfallPanner,this.waterfallPos),s.connect(this.waterfallFilter),this.waterfallFilter.connect(this.waterfallGain),this.waterfallGain.connect(this.waterfallPanner),this.waterfallPanner.connect(this.sfxGain),s.start()}setPannerPosition(t,e){if(!this.ctx)return;const s=this.ctx.currentTime;t.positionX?(t.positionX.setValueAtTime(e.x,s),t.positionY.setValueAtTime(e.y,s),t.positionZ.setValueAtTime(e.z,s)):"setPosition"in t&&t.setPosition(e.x,e.y,e.z)}setWaterfallPosition(t){this.waterfallPos.copy(t),this.waterfallPanner&&this.setPannerPosition(this.waterfallPanner,t)}applySettings(t){if(this.masterVolume=t.masterVolume,this.musicVolume=t.musicVolume,this.sfxVolume=t.sfxVolume,!this.ctx)return;const e=this.ctx.currentTime;this.masterGain&&this.masterGain.gain.setTargetAtTime(this.clampVolume(this.masterVolume),e,.05),this.musicGain&&this.musicGain.gain.setTargetAtTime(this.musicEnabled?this.clampVolume(this.musicVolume)*.72:0,e,.06),this.sfxGain&&this.sfxGain.gain.setTargetAtTime(this.clampVolume(this.sfxVolume),e,.05)}setColorLayers(t){this.unlockedLayers={...t},this.applyLayerTargets(2.2)}unlockLayer(t){this.unlockedLayers[t]=!0,this.applyLayerTargets(2)}setBiome(t){this.currentBiome=t}setFinaleMode(t,e=0){const s=this.finaleActive;this.finaleActive=t,this.finaleTime=e,t?s||(this.lastFinalePhase=-1,this.applyLayerTargets(1.5)):this.lastFinalePhase=-1}applyLayerTargets(t){if(!this.ctx)return;const e=this.ctx.currentTime,s=this.finaleActive?.95:.85,o=this.finaleActive?.75:this.unlockedLayers.green?.68:1e-4,i=this.finaleActive?.72:this.unlockedLayers.blue?.65:1e-4,n=this.finaleActive?.78:this.unlockedLayers.yellow?.72:1e-4,r=this.finaleActive?.9:1e-4;if(this.layerGains.base?.gain.setTargetAtTime(s,e,t*.35),this.layerGains.green?.gain.setTargetAtTime(o,e,t*.4),this.layerGains.blue?.gain.setTargetAtTime(i,e,t*.4),this.layerGains.yellow?.gain.setTargetAtTime(n,e,t*.4),this.layerGains.finale?.gain.setTargetAtTime(r,e,t*.4),this.waterfallGain&&this.waterfallFilter){const l=this.unlockedLayers.blue?.32:.07,c=this.unlockedLayers.blue?1050:480;this.waterfallGain.gain.setTargetAtTime(l,e,1.2),this.waterfallFilter.frequency.setTargetAtTime(c,e,1.2)}}update(t,e,s,o,i=!1){if(o&&(this.currentBiome=o),!this.ctx||this.ctx.state!=="running")return;const n=Math.min(t,.1);if(e?(this.updateListener(e,s),this.updateAmbientWind(n,e.y)):this.updateAmbientWind(n,8),i){this.musicFilter?.frequency.setTargetAtTime(1400,this.ctx.currentTime,.25);return}else{const r=this.finaleActive?7400:5400+this.countUnlockedColors()*480;this.musicFilter?.frequency.setTargetAtTime(r,this.ctx.currentTime,.4)}if(this.finaleActive){this.updateFinaleScore(n);return}this.stepTimer+=n,this.padCycleTimer+=n,this.stepTimer>=this.stepDuration&&(this.stepTimer-=this.stepDuration,this.scheduleScoreStep(this.currentBar,this.currentStep),this.currentStep=(this.currentStep+1)%8,this.currentStep===0&&(this.currentBar=(this.currentBar+1)%yi.length))}countUnlockedColors(){let t=0;return this.unlockedLayers.red&&t++,this.unlockedLayers.green&&t++,this.unlockedLayers.blue&&t++,this.unlockedLayers.yellow&&t++,t}updateListener(t,e){if(!this.ctx)return;const s=this.ctx.listener,o=this.ctx.currentTime;s.positionX?(s.positionX.setValueAtTime(t.x,o),s.positionY.setValueAtTime(t.y,o),s.positionZ.setValueAtTime(t.z,o)):"setPosition"in s&&s.setPosition(t.x,t.y,t.z),e&&(s.forwardX?(s.forwardX.setValueAtTime(e.x,o),s.forwardY.setValueAtTime(e.y,o),s.forwardZ.setValueAtTime(e.z,o),s.upX.setValueAtTime(0,o),s.upY.setValueAtTime(1,o),s.upZ.setValueAtTime(0,o)):"setOrientation"in s&&s.setOrientation(e.x,e.y,e.z,0,1,0))}updateAmbientWind(t,e){if(!this.ctx||!this.windGain||!this.windFilter)return;this.windLfoPhase+=t*.24;const s=.5+.5*Math.sin(this.windLfoPhase)*Math.cos(this.windLfoPhase*.43),o=B.clamp((e-4)/28,0,1),i=this.currentBiome==="mountains"||this.currentBiome==="tree"?1.55:1,n=(.028+s*.032+o*.04)*i,r=260+s*290+o*220,l=this.ctx.currentTime;this.windGain.gain.setTargetAtTime(n,l,.35),this.windFilter.frequency.setTargetAtTime(r,l,.35)}scheduleScoreStep(t,e){const s=this.ctx;if(!s)return;const o=yi[t],i=s.currentTime+.04;if(e===0&&this.layerGains.base&&this.playWarmStringPad(o.pad,this.stepDuration*8.4,.11,this.layerGains.base,i),this.layerGains.base){if([0,3,5,6].includes(e)){const r=e===0?.95:.65;if(Math.random()<r){const l=(t*2+e)%o.piano.length,c=o.piano[l],h=e===0?.16:.09+Math.random()*.05;this.playFeltPianoNote(c,2.6,h,this.layerGains.base,i)}}e===0&&this.playFeltPianoNote(o.bass*2,3.2,.12,this.layerGains.base,i)}if(this.unlockedLayers.green&&this.layerGains.green){if((e===2||e===6)&&Math.random()<.72){const n=o.flute[(t+(e===2?0:2))%o.flute.length];this.playBreathyFlute(n,this.stepDuration*3.2,.095,this.layerGains.green,i)}if((e===1||e===4||e===7)&&Math.random()<.6){const n=o.piano[e%o.piano.length]*.5;this.playMarimbaPluck(n,.55,.085,this.layerGains.green,i)}}if(this.unlockedLayers.blue&&this.layerGains.blue){if(e%2===0||e===5){const n=(e+t)%o.harp.length,r=o.harp[n];this.playHarpPluck(r,1.9,.085,this.layerGains.blue,i)}if(e===4&&t%2===0){const n=o.harp[o.harp.length-1]*2;this.playShimmerTone(n,2.8,.032,this.layerGains.blue,i)}}if(this.unlockedLayers.yellow&&this.layerGains.yellow&&(e===0&&this.playCelloBass(o.bass,this.stepDuration*7.8,.16,this.layerGains.yellow,i),(e===3||e===7)&&Math.random()<.75)){const n=o.bells[(t+e)%o.bells.length];this.playMusicBoxBell(n,1.8,.065,this.layerGains.yellow,i)}}updateFinaleScore(t){this.finaleTime+=t;const e=this.ctx,s=this.layerGains.finale||this.layerGains.base;if(!e||!s)return;const o=this.finaleTime,i=e.currentTime+.03;let n=0;if(o>=25?n=5:o>=20.5?n=4:o>=13?n=3:o>=6?n=2:n=1,n!==this.lastFinalePhase)if(this.lastFinalePhase=n,n===1)this.playWarmStringPad([C.D3,C.A3],6.5,.09,s,i),[C.A4,C.Fs4,C.E4,C.D4].forEach((l,c)=>{this.playFeltPianoNote(l,3.2,.16,s,i+c*1.25)});else if(n===2)this.playCelloBass(C.B1,7.2,.2,s,i),this.playWarmStringPad([C.B2,C.Fs3,C.D4,C.A4],7,.15,s,i),[C.D4,C.Fs4,C.A4,C.B4,C.D5,C.E5,C.Fs5,C.A5,C.D6].forEach((l,c)=>{this.playHarpPluck(l,2.8,.11+c*.008,s,i+c*.62),c%2===0&&this.playFeltPianoNote(l*.5,3,.13,s,i+c*.62)});else if(n===3){this.playCelloBass(C.D2,4.2,.24,s,i),this.playWarmStringPad([C.D3,C.Fs3,C.A3,C.E4,C.Fs4],4.5,.2,s,i),this.playBreathyFlute(C.A5,3.5,.13,s,i+.4),[C.D4,C.Fs4,C.A4,C.D5,C.Fs5,C.A5].forEach((l,c)=>{this.playHarpPluck(l,2.5,.12,s,i+c*.14)});const r=i+4;this.playCelloBass(C.G1,4.2,.22,s,r),this.playWarmStringPad([C.G2,C.D3,C.B3,C.Fs4,C.A4],4.4,.19,s,r),this.playBreathyFlute(C.Fs5,3.4,.13,s,r+.35),[C.G4,C.B4,C.D5,C.Fs5,C.A5].forEach((l,c)=>{this.playMusicBoxBell(l,2.4,.08,s,r+c*.35)})}else n===4?(this.playWarmStringPad([C.D3,C.A3,C.Fs4],5.5,.11,s,i),[C.Fs5,C.E5,C.D5,C.A4,C.B4,C.D5].forEach((l,c)=>{this.playMusicBoxBell(l,2.4,.095,s,i+c*.72)})):n===5&&(this.playFeltPianoNote(C.D3,5.5,.15,s,i),this.playFeltPianoNote(C.A3,5.5,.13,s,i+.18),this.playFeltPianoNote(C.Fs4,5.5,.14,s,i+.38),this.playFeltPianoNote(C.D5,6,.15,s,i+.75),this.playShimmerTone(C.A5,6,.04,s,i+1))}playFeltPianoNote(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createOscillator();r.type="triangle",r.frequency.setValueAtTime(t,i);const l=n.createOscillator();l.type="sine",l.frequency.setValueAtTime(t*2,i);const c=n.createGain();c.gain.value=.16;const h=n.createBiquadFilter();h.type="lowpass",h.frequency.setValueAtTime(Math.min(2600,t*5.5),i),h.frequency.exponentialRampToValueAtTime(Math.max(420,t*1.7),i+e*.75);const u=n.createGain();u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(s,i+.022),u.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(h),l.connect(c),c.connect(h),h.connect(u),u.connect(o),r.start(i),l.start(i),r.stop(i+e+.05),l.stop(i+e+.05)}playWarmStringPad(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createBiquadFilter();r.type="lowpass",r.frequency.setValueAtTime(520,i),r.frequency.linearRampToValueAtTime(980,i+e*.45),r.frequency.linearRampToValueAtTime(480,i+e);const l=n.createGain();l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(s/Math.max(1,t.length*.65),i+e*.35),l.gain.linearRampToValueAtTime(1e-4,i+e),r.connect(l),l.connect(o);for(const c of t){const h=n.createOscillator();h.type="sawtooth",h.frequency.setValueAtTime(c*.997,i);const u=n.createOscillator();u.type="triangle",u.frequency.setValueAtTime(c*1.003,i),h.connect(r),u.connect(r),h.start(i),u.start(i),h.stop(i+e+.05),u.stop(i+e+.05)}}playBreathyFlute(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createOscillator();r.type="sine",r.frequency.setValueAtTime(t,i);const l=n.createOscillator();l.frequency.setValueAtTime(4.6,i);const c=n.createGain();c.gain.setValueAtTime(0,i),c.gain.linearRampToValueAtTime(t*.008,i+.45),l.connect(c),c.connect(r.frequency);const h=n.createGain();if(h.gain.setValueAtTime(1e-4,i),h.gain.linearRampToValueAtTime(s,i+.24),h.gain.setValueAtTime(s*.85,i+e*.65),h.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(h),h.connect(o),this.pinkNoiseBuf){const u=n.createBufferSource();u.buffer=this.pinkNoiseBuf;const f=n.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(t*2.2,i),f.Q.value=3.5;const d=n.createGain();d.gain.setValueAtTime(1e-4,i),d.gain.linearRampToValueAtTime(s*.28,i+.14),d.gain.exponentialRampToValueAtTime(1e-4,i+.45),u.connect(f),f.connect(d),d.connect(o),u.start(i),u.stop(i+.5)}l.start(i),r.start(i),l.stop(i+e+.05),r.stop(i+e+.05)}playMarimbaPluck(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createOscillator();r.type="sine",r.frequency.setValueAtTime(t,i);const l=n.createOscillator();l.type="sine",l.frequency.setValueAtTime(t*4,i);const c=n.createGain();c.gain.setValueAtTime(s*.45,i),c.gain.exponentialRampToValueAtTime(1e-4,i+.055);const h=n.createGain();h.gain.setValueAtTime(1e-4,i),h.gain.linearRampToValueAtTime(s,i+.008),h.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(h),l.connect(c),c.connect(o),h.connect(o),r.start(i),l.start(i),r.stop(i+e+.03),l.stop(i+.08)}playHarpPluck(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createOscillator();r.type="triangle",r.frequency.setValueAtTime(t,i);const l=n.createBiquadFilter();l.type="lowpass",l.frequency.setValueAtTime(Math.min(5500,t*7),i),l.frequency.exponentialRampToValueAtTime(Math.max(500,t*1.5),i+e*.65);const c=n.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(s,i+.01),c.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(l),l.connect(c),c.connect(o),r.start(i),r.stop(i+e+.04)}playMusicBoxBell(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=[[1,1,e],[2.756,.25,e*.45],[5.404,.08,e*.22]];for(const[l,c,h]of r){const u=n.createOscillator();u.type="sine",u.frequency.setValueAtTime(t*l,i);const f=n.createGain();f.gain.setValueAtTime(1e-4,i),f.gain.linearRampToValueAtTime(s*c,i+.006),f.gain.exponentialRampToValueAtTime(1e-4,i+h),u.connect(f),f.connect(o),u.start(i),u.stop(i+h+.03)}}playCelloBass(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createOscillator();r.type="sawtooth",r.frequency.setValueAtTime(t,i);const l=n.createOscillator();l.type="sine",l.frequency.setValueAtTime(t,i);const c=n.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(280,i),c.frequency.linearRampToValueAtTime(420,i+e*.4),c.frequency.linearRampToValueAtTime(240,i+e);const h=n.createGain();h.gain.setValueAtTime(1e-4,i),h.gain.linearRampToValueAtTime(s,i+.65),h.gain.setValueAtTime(s*.85,i+e*.72),h.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(c),l.connect(c),c.connect(h),h.connect(o),r.start(i),l.start(i),r.stop(i+e+.05),l.stop(i+e+.05)}playShimmerTone(t,e,s,o,i){const n=this.ctx;if(!n)return;const r=n.createOscillator();r.type="sine",r.frequency.setValueAtTime(t,i);const l=n.createGain();l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(s,i+.5),l.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(l),l.connect(o),r.start(i),r.stop(i+e+.04)}playFootstep(t="wool",e=!1){const s=this.ctx;if(!s||!this.sfxGain||s.state!=="running")return;const o=s.currentTime,i=e?1.15:.78,n=.92+Math.random()*.16;if(t==="wool"){const r=s.createOscillator();r.type="sine",r.frequency.setValueAtTime(118*n,o),r.frequency.exponentialRampToValueAtTime(58,o+.065);const l=s.createGain();if(l.gain.setValueAtTime(1e-4,o),l.gain.linearRampToValueAtTime(.14*i,o+.008),l.gain.exponentialRampToValueAtTime(1e-4,o+.075),r.connect(l),l.connect(this.sfxGain),r.start(o),r.stop(o+.085),this.pinkNoiseBuf){const c=s.createBufferSource();c.buffer=this.pinkNoiseBuf;const h=s.createBiquadFilter();h.type="bandpass",h.frequency.value=340*n,h.Q.value=1.2;const u=s.createGain();u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(.11*i,o+.012),u.gain.exponentialRampToValueAtTime(1e-4,o+.065),c.connect(h),h.connect(u),u.connect(this.sfxGain),c.start(o,Math.random()*1.2,.08)}}else if(t==="wood"){const r=s.createOscillator();r.type="triangle",r.frequency.setValueAtTime(240*n,o),r.frequency.exponentialRampToValueAtTime(115,o+.045);const l=s.createBiquadFilter();l.type="bandpass",l.frequency.value=540*n,l.Q.value=2;const c=s.createGain();c.gain.setValueAtTime(1e-4,o),c.gain.linearRampToValueAtTime(.19*i,o+.005),c.gain.exponentialRampToValueAtTime(1e-4,o+.055),r.connect(l),l.connect(c),c.connect(this.sfxGain),r.start(o),r.stop(o+.065)}else if(this.whiteNoiseBuf){const r=s.createBufferSource();r.buffer=this.whiteNoiseBuf;const l=s.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(1500*n,o),l.frequency.exponentialRampToValueAtTime(650,o+.12),l.Q.value=1.8;const c=s.createGain();c.gain.setValueAtTime(1e-4,o),c.gain.linearRampToValueAtTime(.13*i,o+.014),c.gain.exponentialRampToValueAtTime(1e-4,o+.13),r.connect(l),l.connect(c),c.connect(this.sfxGain),r.start(o,Math.random()*1,.15)}}playJump(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime,s=t.createOscillator();s.type="sine",s.frequency.setValueAtTime(175,e),s.frequency.exponentialRampToValueAtTime(340,e+.14);const o=t.createGain();if(o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.16,e+.016),o.gain.exponentialRampToValueAtTime(1e-4,e+.17),s.connect(o),o.connect(this.sfxGain),s.start(e),s.stop(e+.19),this.pinkNoiseBuf){const i=t.createBufferSource();i.buffer=this.pinkNoiseBuf;const n=t.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(420,e),n.frequency.exponentialRampToValueAtTime(980,e+.13),n.Q.value=1.4;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.12,e+.03),r.gain.exponentialRampToValueAtTime(1e-4,e+.15),i.connect(n),n.connect(r),r.connect(this.sfxGain),i.start(e,Math.random(),.17)}}playLand(t=.7){const e=this.ctx;if(!e||!this.sfxGain||e.state!=="running")return;const s=e.currentTime,o=B.clamp(t,.25,1.3),i=e.createOscillator();i.type="sine",i.frequency.setValueAtTime(132,s),i.frequency.exponentialRampToValueAtTime(52,s+.11);const n=e.createGain();if(n.gain.setValueAtTime(1e-4,s),n.gain.linearRampToValueAtTime(.22*o,s+.01),n.gain.exponentialRampToValueAtTime(1e-4,s+.13),i.connect(n),n.connect(this.sfxGain),i.start(s),i.stop(s+.15),this.pinkNoiseBuf){const r=e.createBufferSource();r.buffer=this.pinkNoiseBuf;const l=e.createBiquadFilter();l.type="lowpass",l.frequency.value=480;const c=e.createGain();c.gain.setValueAtTime(1e-4,s),c.gain.linearRampToValueAtTime(.14*o,s+.015),c.gain.exponentialRampToValueAtTime(1e-4,s+.12),r.connect(l),l.connect(c),c.connect(this.sfxGain),r.start(s,Math.random(),.14)}}playStitchTick(t){const e=this.ctx;if(!e||!this.sfxGain||e.state!=="running")return;const s=e.currentTime;if(s-this.lastStitchTickTime<.11)return;this.lastStitchTickTime=s;const o=e.createOscillator();o.type="triangle",o.frequency.setValueAtTime(720+t*340,s),o.frequency.exponentialRampToValueAtTime(260,s+.025);const i=e.createGain();i.gain.setValueAtTime(1e-4,s),i.gain.linearRampToValueAtTime(.12,s+.003),i.gain.exponentialRampToValueAtTime(1e-4,s+.032),o.connect(i),i.connect(this.sfxGain),o.start(s),o.stop(s+.04);const n=Math.min(mo.length-1,Math.floor(t*mo.length)),r=mo[n];this.playHarpPluck(r,.55,.095,this.sfxGain,s),this.reverbNode&&this.playHarpPluck(r,.6,.04,this.reverbNode,s)}playStitchComplete(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime;[C.D4,C.Fs4,C.A4,C.D5,C.Fs5].forEach((o,i)=>{const n=e+i*.075;this.playHarpPluck(o,2,.13,this.sfxGain,n),this.reverbNode&&this.playMusicBoxBell(o*2,1.4,.045,this.reverbNode,n+.04)})}playGrappleLatch(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime,s=t.createOscillator();s.type="triangle",s.frequency.setValueAtTime(220,e),s.frequency.exponentialRampToValueAtTime(460,e+.06),s.frequency.exponentialRampToValueAtTime(290,e+.22);const o=t.createGain();o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.2,e+.008),o.gain.exponentialRampToValueAtTime(1e-4,e+.25),s.connect(o),o.connect(this.sfxGain),s.start(e),s.stop(e+.27);const i=t.createOscillator();i.type="sine",i.frequency.setValueAtTime(1180,e),i.frequency.exponentialRampToValueAtTime(420,e+.03);const n=t.createGain();n.gain.setValueAtTime(.14,e),n.gain.exponentialRampToValueAtTime(1e-4,e+.035),i.connect(n),n.connect(this.sfxGain),i.start(e),i.stop(e+.04)}playGrappleRelease(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime;if(this.pinkNoiseBuf){const s=t.createBufferSource();s.buffer=this.pinkNoiseBuf;const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(860,e),o.frequency.exponentialRampToValueAtTime(340,e+.14),o.Q.value=1.6;const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.15,e+.02),i.gain.exponentialRampToValueAtTime(1e-4,e+.16),s.connect(o),o.connect(i),i.connect(this.sfxGain),s.start(e,Math.random(),.18)}}playUnravelTick(t=0){const e=this.ctx;if(!e||!this.sfxGain||e.state!=="running")return;const s=e.currentTime;if(s-this.lastUnravelTickTime<.1)return;if(this.lastUnravelTickTime=s,this.pinkNoiseBuf){const i=e.createBufferSource();i.buffer=this.pinkNoiseBuf;const n=e.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(520+t*480,s),n.frequency.exponentialRampToValueAtTime(320+t*240,s+.08),n.Q.value=2.8;const r=e.createGain();r.gain.setValueAtTime(1e-4,s),r.gain.linearRampToValueAtTime(.14,s+.014),r.gain.exponentialRampToValueAtTime(1e-4,s+.09),i.connect(n),n.connect(r),r.connect(this.sfxGain),i.start(s,Math.random(),.1)}const o=C.A4-t*85;this.playMarimbaPluck(o,.16,.06,this.sfxGain,s)}playUnravelComplete(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime;[C.E5,C.D5,C.B4,C.A4,C.D5].forEach((o,i)=>{this.playHarpPluck(o,1.4,.11,this.sfxGain,e+i*.07)})}playColorWave(t){const e=this.ctx;if(!e||!this.sfxGain||e.state!=="running")return;const s=e.currentTime,o={red:[C.D3,C.A3,C.D4,C.Fs4,C.A4,C.D5],green:[C.G3,C.B3,C.D4,C.Fs4,C.A4,C.Cs5],blue:[C.A3,C.Cs4,C.E4,C.A4,C.B4,C.E5],yellow:[C.D3,C.Fs3,C.A3,C.E4,C.Fs4,C.A5]},i=this.reverbNode||this.sfxGain,n=o[t];if(this.playWarmStringPad(n.slice(0,4),4.6,.24,this.sfxGain,s),this.pinkNoiseBuf){const r=e.createBufferSource();r.buffer=this.pinkNoiseBuf;const l=e.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(180,s),l.frequency.exponentialRampToValueAtTime(1600,s+1.8),l.frequency.exponentialRampToValueAtTime(340,s+3.8),l.Q.value=1.1;const c=e.createGain();c.gain.setValueAtTime(1e-4,s),c.gain.linearRampToValueAtTime(.24,s+.9),c.gain.exponentialRampToValueAtTime(1e-4,s+3.9),r.connect(l),l.connect(c),c.connect(this.sfxGain),r.start(s,0,4)}n.forEach((r,l)=>{const c=s+.15+l*.14;this.playHarpPluck(r,2.8,.14,this.sfxGain,c),this.playMusicBoxBell(r*2,2.4,.08,i,c+.08)})}playSkeinCollect(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime;[C.A5,C.D6,C.Fs6,C.A6].forEach((o,i)=>{const n=e+i*.085;this.playMusicBoxBell(o,1.5,.12,this.sfxGain,n),this.reverbNode&&this.playShimmerTone(o,1.8,.045,this.reverbNode,n)})}playUiClick(){const t=this.ctx;if(!t||!this.sfxGain||t.state!=="running")return;const e=t.currentTime;this.playMarimbaPluck(C.D5,.14,.08,this.sfxGain,e)}clampVolume(t){return B.clamp(Number.isFinite(t)?t:.7,0,1)}dispose(){this.disposed=!0,this.removeGestureListeners(),this.ctx&&(this.ctx.close().catch(()=>{}),this.ctx=null)}}const Wi={red:"#e2433b",green:"#45b86c",blue:"#43a5e0",yellow:"#f0b63e"},Ka={red:"Red Thread",green:"Emerald Thread",blue:"Azure Thread",yellow:"Amber Thread"},ja=32,fo=260,bi=2.25,Qa=4.9,Us=40,bo=6,we=new p,Ds=new p,Ls=new p;new p;const zs=new p,ts=new p,Es=new p,Ja=new p(0,1,0),tr=new p(1,0,0),Mi=new V;class go{mesh;geometry;positions;normals;segments;radial;constructor(t,e=Us,s=bo){this.segments=e,this.radial=s;const o=s+1,i=(e+1)*o;this.positions=new Float32Array(i*3),this.normals=new Float32Array(i*3);const n=new Float32Array(i*2),r=[];for(let l=0;l<=e;l++){const c=l/e;for(let h=0;h<=s;h++){const u=l*o+h;n[u*2]=c*8,n[u*2+1]=h/s}}for(let l=0;l<e;l++)for(let c=0;c<s;c++){const h=l*o+c,u=(l+1)*o+c,f=(l+1)*o+(c+1),d=l*o+(c+1);r.push(h,u,d,u,f,d)}this.geometry=new Gt,this.geometry.setAttribute("position",new St(this.positions,3)),this.geometry.setAttribute("normal",new St(this.normals,3)),this.geometry.setAttribute("uv",new St(n,2)),this.geometry.setIndex(r),this.mesh=new A(this.geometry,t),this.mesh.frustumCulled=!1,this.mesh.visible=!1}updateFromCurve(t,e,s,o=!0){const i=this.radial+1;for(let n=0;n<=this.segments;n++){const r=n/this.segments;t.getPoint(r,Ls),t.getTangent(r,zs).normalize();const l=Math.abs(zs.y)>.92?tr:Ja;ts.crossVectors(zs,l).normalize(),Es.crossVectors(zs,ts).normalize();const c=1+.16*Math.sin(r*18-s*12),h=o?.55+.45*Math.sin(r*Math.PI):1,u=e*c*h,f=r*Math.PI*6-s*5;for(let d=0;d<=this.radial;d++){const m=d/this.radial*Math.PI*2+f,g=Math.cos(m),b=Math.sin(m),v=ts.x*g+Es.x*b,x=ts.y*g+Es.y*b,w=ts.z*g+Es.z*b,S=(n*i+d)*3;this.positions[S]=Ls.x+v*u,this.positions[S+1]=Ls.y+x*u,this.positions[S+2]=Ls.z+w*u,this.normals[S]=v,this.normals[S+1]=x,this.normals[S+2]=w}}this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.normal.needsUpdate=!0,this.mesh.visible=!0}hide(){this.mesh.visible=!1}dispose(){for(let t=0;t<this.mesh.children.length;t++){const e=this.mesh.children[t];e instanceof A&&e.material instanceof bn&&e.material.dispose()}this.geometry.dispose()}}class er{constructor(t=340){this.maxCount=t,this.positions=new Float32Array(t*3),this.colors=new Float32Array(t*3);for(let e=0;e<t;e++)this.particles.push({active:!1,pos:new p(0,-500,0),vel:new p,age:0,life:1,gravity:-2,baseColor:new V("#fff2d6")}),this.positions[e*3+1]=-500;this.geometry=new Gt,this.geometry.setAttribute("position",new St(this.positions,3)),this.geometry.setAttribute("color",new St(this.colors,3)),this.spriteTex=this.createSoftWoolSprite(),this.material=new So({size:.42,map:this.spriteTex,vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1,blending:Ye,sizeAttenuation:!0}),this.points=new qs(this.geometry,this.material),this.points.frustumCulled=!1}points;particles=[];positions;colors;geometry;material;spriteTex;cursor=0;createSoftWoolSprite(){const t=document.createElement("canvas");t.width=64,t.height=64;const e=t.getContext("2d");if(e){const o=e.createRadialGradient(32,32,2,32,32,30);o.addColorStop(0,"rgba(255,255,255,1)"),o.addColorStop(.32,"rgba(255,244,225,0.85)"),o.addColorStop(.7,"rgba(255,220,185,0.22)"),o.addColorStop(1,"rgba(255,210,170,0)"),e.fillStyle=o,e.fillRect(0,0,64,64)}const s=new Ti(t);return s.colorSpace=Mo,s}emitBurst(t,e,s,o=3.2,i=1.6,n=.6,r=1.35){Mi.set(e);for(let l=0;l<s;l++){const c=this.particles[this.cursor];this.cursor=(this.cursor+1)%this.maxCount,c.active=!0,c.age=0,c.life=n+Math.random()*(r-n),c.gravity=-2.4,c.pos.set(t.x+(Math.random()-.5)*.45,t.y+(Math.random()-.5)*.45,t.z+(Math.random()-.5)*.45);const h=Math.random()*Math.PI*2,u=Math.random()*Math.PI*.72,f=o*(.45+Math.random()*.75);c.vel.set(Math.cos(h)*Math.sin(u)*f,Math.cos(u)*f+i,Math.sin(h)*Math.sin(u)*f),c.baseColor.copy(Mi),c.baseColor.offsetHSL((Math.random()-.5)*.04,0,(Math.random()-.5)*.14)}}emitColorFountain(t,e){const s=Wi[e];this.emitBurst(t,s,64,5.8,7.2,1.3,2.6),this.emitBurst(t,"#ffdf85",38,4.5,8.6,1.4,2.8)}update(t){let e=!1;for(let s=0;s<this.maxCount;s++){const o=this.particles[s];if(!o.active)continue;if(o.age+=t,o.age>=o.life){o.active=!1,this.positions[s*3+1]=-500,this.colors[s*3]=0,this.colors[s*3+1]=0,this.colors[s*3+2]=0;continue}e=!0,o.vel.y+=o.gravity*t,o.vel.multiplyScalar(Math.pow(.45,t)),o.pos.addScaledVector(o.vel,t);const i=o.age/o.life,n=Math.sin(Math.min(1,i*4)*Math.PI*.5)*(1-i);this.positions[s*3]=o.pos.x,this.positions[s*3+1]=o.pos.y,this.positions[s*3+2]=o.pos.z,this.colors[s*3]=o.baseColor.r*n,this.colors[s*3+1]=o.baseColor.g*n,this.colors[s*3+2]=o.baseColor.b*n}e&&(this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.color.needsUpdate=!0)}dispose(){this.geometry.dispose(),this.material.dispose(),this.spriteTex.dispose()}}class sr{scene;world;player;stitchModel;camera;audio;colorWaveState;callbacks;fxGroup=new J;stitchRibbon;goldStitchRibbon;unravelRibbon;stitchHeadOrb;stitchLight;particles;crimsonYarnMat;goldYarnMat;unravelYarnMat;activeStitch=null;activeUnravel=null;nearestStitch=null;nearestUnravel=null;nearFinaleAltar=!1;autoWeaving=!1;elapsed=0;sparkleTimer=0;activeCutsceneTimer=0;redWaveStartedAt=-1;hudInfo={promptText:"",promptKey:"",isStitching:!1,stitchProgress:0,canUnravel:!1,skeinsCollected:0,skeinsTotal:0,isCutscene:!1,finaleReady:!1};constructor(t,e,s,o,i,n,r,l={}){this.scene=t,this.world=e,this.player=s,this.stitchModel=o,this.camera=i,this.audio=n,this.colorWaveState=r,this.callbacks=l,this.fxGroup.name="MechanicsFX",this.crimsonYarnMat=new re({color:"#c41e1e",emissive:"#ff3a26",emissiveIntensity:1.45,roughness:.62,metalness:0}),this.goldYarnMat=new re({color:"#ffd978",emissive:"#ffbe42",emissiveIntensity:1.85,roughness:.38,metalness:.12}),this.unravelYarnMat=new re({color:"#ead9c0",emissive:"#df5948",emissiveIntensity:.42,roughness:.78,metalness:0}),this.stitchRibbon=new go(this.crimsonYarnMat,Us,bo),Lt(this.stitchRibbon.mesh,{color:"#c8241e",rimColor:"#ffd985",length:.015,layers:3,density:1,opacity:.65,colorChannel:"always"}),this.goldStitchRibbon=new go(this.goldYarnMat,Us,5),this.unravelRibbon=new go(this.unravelYarnMat,Us,bo),Lt(this.unravelRibbon.mesh,{color:"#ebd9be",rimColor:"#ffd985",length:.014,layers:2,density:.9,opacity:.55,colorChannel:"always"}),this.fxGroup.add(this.stitchRibbon.mesh,this.goldStitchRibbon.mesh,this.unravelRibbon.mesh),this.stitchHeadOrb=new J;const c=new A(new yn(.085,1),new Kt({color:"#fff3c4"})),h=new A(new Ft(.14,.018,6,18),new Kt({color:"#ff6e4a",transparent:!0,opacity:.85}));this.stitchHeadOrb.add(c,h),this.stitchHeadOrb.visible=!1,this.fxGroup.add(this.stitchHeadOrb),this.stitchLight=new Xs("#ff844d",0,10.5,1.7),this.fxGroup.add(this.stitchLight),this.particles=new er(420),this.fxGroup.add(this.particles.points),this.scene.add(this.fxGroup),this.world.waterfallPosition&&this.audio.setWaterfallPosition(this.world.waterfallPosition),this.hudInfo.skeinsTotal=this.world.skeins.length}isFinaleReady(){const t=this.colorWaveState.unlocked;return t.green&&t.blue&&t.yellow}isCutsceneActive(){return this.activeCutsceneTimer>0}getInteractionState(){return this.hudInfo}handleInteractPress(){return this.activeCutsceneTimer>0?!1:this.nearFinaleAltar&&this.isFinaleReady()?(this.cancelActiveWeaving(),this.callbacks.onFinaleTriggered?.(),!0):this.activeStitch?(this.autoWeaving=!0,!0):this.nearestStitch&&!this.nearestStitch.restored?(this.startStitching(this.nearestStitch),!0):this.activeUnravel?(this.autoWeaving=!0,!0):this.nearestUnravel&&!this.nearestUnravel.unraveled?(this.startUnraveling(this.nearestUnravel),!0):!1}handlePrimaryAction(){return this.activeCutsceneTimer>0?!0:this.activeStitch||this.activeUnravel?(this.autoWeaving=!0,!0):this.nearFinaleAltar&&this.isFinaleReady()?(this.callbacks.onFinaleTriggered?.(),!0):this.nearestStitch&&!this.nearestStitch.restored?(this.startStitching(this.nearestStitch),!0):this.nearestUnravel&&!this.nearestUnravel.unraveled?(this.startUnraveling(this.nearestUnravel),!0):!1}update(t,e){const s=Math.min(t,.08);if(this.elapsed+=s,this.updateColorWaves(s),this.particles.update(s),this.activeCutsceneTimer>0&&(this.activeCutsceneTimer=Math.max(0,this.activeCutsceneTimer-s)),!e){(this.activeStitch||this.activeUnravel)&&this.cancelActiveWeaving(),this.hudInfo.promptText="",this.hudInfo.promptKey="",this.hudInfo.isStitching=!1,this.hudInfo.stitchProgress=0,this.hudInfo.canUnravel=!1,this.hudInfo.isCutscene=this.activeCutsceneTimer>0,this.hudInfo.finaleReady=this.isFinaleReady();return}this.player.getPosition(we),this.updateSkeinPickups(we),this.scanInteractables(we);const o=this.player.isInteractHeld();o&&!this.activeStitch&&!this.activeUnravel&&this.activeCutsceneTimer<=0&&(this.nearestStitch&&!this.nearestStitch.restored?this.startStitching(this.nearestStitch):this.nearestUnravel&&!this.nearestUnravel.unraveled&&this.startUnraveling(this.nearestUnravel)),this.activeStitch?this.updateActiveStitch(s,we,o):this.activeUnravel?this.updateActiveUnravel(s,we,o):(this.stitchRibbon.hide(),this.goldStitchRibbon.hide(),this.unravelRibbon.hide(),this.stitchHeadOrb.visible=!1,this.stitchLight.intensity=B.lerp(this.stitchLight.intensity,0,s*10)),this.refreshHUDInfo()}scanInteractables(t){const e=t.distanceTo(this.world.finaleAltarPosition);this.nearFinaleAltar=e<=Qa;let s=null,o=1/0;for(let r=0;r<this.world.stitchables.length;r++){const l=this.world.stitchables[r];if(l.restored)continue;const c=t.x-l.position.x,h=t.z-l.position.z,u=Math.abs(t.y-l.position.y),f=Math.hypot(c,h),d=Math.max(l.radius,3.8);f<=d&&u<=Math.max(4.5,d*.85)&&f<o&&(o=f,s=l)}this.nearestStitch=s;let i=null,n=1/0;for(let r=0;r<this.world.unravelPuzzles.length;r++){const l=this.world.unravelPuzzles[r];if(l.unraveled)continue;const c=t.distanceTo(l.position),h=Math.max(l.radius,3.8);c<=h&&c<n&&(n=c,i=l)}this.nearestUnravel=i}startStitching(t){this.activeUnravel=null,this.unravelRibbon.hide(),this.activeStitch=t,this.autoWeaving=!0,this.player.setStitchingState(!0,t.progress,t.position),this.stitchModel.setStitchGlow(.8)}startUnraveling(t){this.activeStitch=null,this.stitchRibbon.hide(),this.goldStitchRibbon.hide(),this.activeUnravel=t,this.autoWeaving=!0,this.player.setStitchingState(!0,t.progress,t.position),this.stitchModel.setStitchGlow(.55)}cancelActiveWeaving(){this.activeStitch=null,this.activeUnravel=null,this.autoWeaving=!1,this.stitchRibbon.hide(),this.goldStitchRibbon.hide(),this.unravelRibbon.hide(),this.stitchHeadOrb.visible=!1,this.stitchLight.intensity=0,this.player.setStitchingState(!1),this.stitchModel.setStitchGlow(0)}updateActiveStitch(t,e,s){const o=this.activeStitch;if(!o||o.restored){this.cancelActiveWeaving();return}if(Math.hypot(e.x-o.position.x,e.z-o.position.z)>Math.max(o.radius,4)+3.8){this.cancelActiveWeaving();return}const n=o.type==="shrine"?2.95:2.45,r=s?1.16:this.autoWeaving?1:0;if(r<=0){this.cancelActiveWeaving();return}o.progress=Math.min(1,o.progress+t/n*r);const l=o.progress*o.progress*(3-2*o.progress);o.onProgress?.(l),this.player.setStitchingState(!0,o.progress,o.position),this.stitchModel.setStitchGlow(.65+.35*Math.sin(this.elapsed*9)),this.audio.playStitchTick(o.progress),this.stitchModel.getStitchHandWorldPosition(Ds);const c=this.buildStitchCurveAndHead(o,l,Ds);this.stitchHeadOrb.position.copy(c);const h=.85+.3*Math.sin(this.elapsed*16);if(this.stitchHeadOrb.scale.setScalar(h),this.stitchHeadOrb.rotation.y=this.elapsed*5.2,this.stitchHeadOrb.rotation.x=this.elapsed*3.1,this.stitchHeadOrb.visible=!0,this.stitchLight.position.copy(c).add(new p(0,.35,0)),this.stitchLight.intensity=2.8+.9*Math.sin(this.elapsed*14),this.sparkleTimer+=t,this.sparkleTimer>=.026){this.sparkleTimer=0;const u=o.colorChannel?Wi[o.colorChannel]:"#ffe27a";this.particles.emitBurst(c,"#ff3e33",3,2.3,1.35,.45,.95),this.particles.emitBurst(c,"#ffdf78",2,2.8,1.85,.55,1.15),o.colorChannel&&this.particles.emitBurst(c,u,2,2.4,1.6,.5,1.05)}o.progress>=1&&this.completeStitchable(o,!1)}buildStitchCurveAndHead(t,e,s){const o=t.anchorPoints.length>=2?t.anchorPoints:[t.position],i=[s.clone()],n=o[0],r=s.clone().lerp(n,.45);r.y+=.55+Math.sin(this.elapsed*7)*.14,i.push(r);let l=n.clone();if(o.length===1)l=n.clone(),l.y+=Math.sin(this.elapsed*14)*.18,i.push(l);else{const d=e*(o.length-1),m=Math.min(o.length-2,Math.floor(d)),g=d-m;for(let b=0;b<=m;b++){const v=o[b].clone();v.y+=Math.sin(b*2.1+this.elapsed*5)*.06,i.push(v)}l=o[m].clone().lerp(o[m+1],g),l.y+=Math.abs(Math.sin(this.elapsed*15))*.28,i.push(l)}const c=new pt(i,!1,"catmullrom",.45);this.stitchRibbon.updateFromCurve(c,.031,this.elapsed,!1);const h=[],u=14;for(let d=0;d<=u;d++){const m=d/u,g=c.getPoint(m),b=m*Math.PI*10-this.elapsed*9,v=.038*Math.sin(m*Math.PI);g.x+=Math.cos(b)*v,g.y+=Math.sin(b)*v,g.z+=Math.sin(b*.7)*v*.6,h.push(g)}const f=new pt(h);return this.goldStitchRibbon.updateFromCurve(f,.01,this.elapsed*1.4,!0),l}completeStitchable(t,e){t.restored=!0,t.progress=1,t.onProgress?.(1),t.onComplete?.(),this.activateStitchableColliders(t),this.activeStitch===t&&this.cancelActiveWeaving(),e?t.colorChannel&&this.unlockColor(t.colorChannel,!1,!0):(this.audio.playStitchComplete(),this.particles.emitBurst(t.position,"#ff594d",24,3.8,2.8,.7,1.5),this.particles.emitBurst(t.position,"#ffe28a",18,3.2,3.4,.8,1.6),t.colorChannel?(this.triggerColorWave(t.colorChannel,t.position,!0),this.callbacks.onToast?.(`${Ka[t.colorChannel]} Awakened!`,4e3)):this.callbacks.onToast?.(`Stitched: ${t.label}`,2800),this.callbacks.onSaveRequested?.())}activateStitchableColliders(t){if(t.worldColliders&&t.worldColliders.length>0){for(let e=0;e<t.worldColliders.length;e++)t.worldColliders[e].active=!0;return}if(t.colliderBoxes&&t.colliderBoxes.length>0)for(let e=0;e<t.colliderBoxes.length;e++){const s=t.colliderBoxes[e],o=`stitch_${t.id}_${e}`,i=this.world.colliders.find(n=>n.id===o||n.box===s);if(i)i.active=!0;else{const n={id:o,box:s,active:!0,walkable:!0,surface:t.type==="bridge"||t.type==="stairs"?"wood":"wool"};this.world.colliders.push(n)}}}updateActiveUnravel(t,e,s){const o=this.activeUnravel;if(!o||o.unraveled){this.cancelActiveWeaving();return}if(e.distanceTo(o.position)>Math.max(o.radius,4)+3.5){this.cancelActiveWeaving();return}const n=2.15,r=s?1.18:this.autoWeaving?1:0;if(r<=0){this.cancelActiveWeaving();return}o.progress=Math.min(1,o.progress+t/n*r);const l=o.progress*o.progress*(3-2*o.progress);if(o.onProgress)o.onProgress(l);else{const d=Math.max(.01,1-l);o.meshGroup.scale.set(d,d,d),o.meshGroup.rotation.y+=t*4.5}this.player.setStitchingState(!0,o.progress,o.position),this.stitchModel.setStitchGlow(.45+.35*Math.sin(this.elapsed*10)),this.audio.playUnravelTick(o.progress),this.stitchModel.getStitchHandWorldPosition(Ds);const c=[],h=2.5,u=10;for(let d=0;d<=u;d++){const m=d/u,g=m*Math.PI*2*h-this.elapsed*7.5,b=(1-m)*(1.25*(1-l*.5))+.14,v=new p().lerpVectors(o.position,Ds,m);v.x+=Math.cos(g)*b,v.y+=.65+Math.sin(m*Math.PI)*.9+Math.sin(g)*b*.45,v.z+=Math.sin(g)*b,c.push(v)}const f=new pt(c);this.unravelRibbon.updateFromCurve(f,.048,this.elapsed,!0),this.sparkleTimer+=t,this.sparkleTimer>=.05&&(this.sparkleTimer=0,this.particles.emitBurst(o.position,"#f5e4ca",2,2.4,1.8,.55,1.1),this.particles.emitBurst(o.position,"#e3554b",1,2.2,1.6,.5,.95)),o.progress>=1&&this.completeUnravelPuzzle(o,!1)}completeUnravelPuzzle(t,e){t.unraveled=!0,t.progress=1,t.onProgress?.(1),t.onComplete?.(),t.meshGroup.visible=!1,t.worldCollider&&(t.worldCollider.active=!1);for(let s=0;s<this.world.colliders.length;s++){const o=this.world.colliders[s];(o.box===t.colliderBox||o.id===t.id||o.id===`unravel_${t.id}`)&&(o.active=!1)}this.activeUnravel===t&&this.cancelActiveWeaving(),e||(this.audio.playUnravelComplete(),this.particles.emitBurst(t.position,"#f5e8d3",28,3.8,2.6,.7,1.5),this.particles.emitBurst(t.position,"#e24c44",14,3.2,2.2,.7,1.4),this.callbacks.onToast?.(`Passage Opened: ${t.label}`,2800),this.callbacks.onSaveRequested?.())}updateSkeinPickups(t){let e=0;const s=t.y+.72;for(let o=0;o<this.world.skeins.length;o++){const i=this.world.skeins[o];if(i.collected){e++;continue}const n=t.x-i.position.x,r=s-i.position.y,l=t.z-i.position.z;n*n+r*r+l*l<=bi*bi&&(i.collected=!0,i.mesh.visible=!1,e++,this.audio.playSkeinCollect(),this.particles.emitBurst(i.position,"#ffd966",28,3.6,2.8,.65,1.4),this.particles.emitBurst(i.position,"#fff6d1",14,2.6,3.2,.55,1.2),this.callbacks.onToast?.(`Golden Skein Collected (${e}/${this.world.skeins.length})`,2800),this.callbacks.onSaveRequested?.())}this.hudInfo.skeinsCollected=e,this.hudInfo.skeinsTotal=this.world.skeins.length}updateColorWaves(t){for(let e=0;e<Pe.length;e++){const s=Pe[e],o=this.colorWaveState.radii[s],i=this.colorWaveState.targets[s];if(o<i){const n=o<18?.65+o/18*.35:1;this.colorWaveState.radii[s]=Math.min(i,o+ja*n*t)}else o>i&&(this.colorWaveState.radii[s]=i)}}triggerColorWave(t,e,s=!0){const o=e?e.clone():this.colorWaveState.origins[t].clone();if(this.colorWaveState.origins[t].copy(o),this.colorWaveState.unlocked[t]=!0,this.colorWaveState.targets[t]=fo,t==="red"&&this.redWaveStartedAt<0&&(this.redWaveStartedAt=this.elapsed),t==="yellow")for(let i=0;i<this.world.villagers.length;i++)this.world.villagers[i].awakened=!0;this.audio.unlockLayer(t),this.audio.playColorWave(t),this.particles.emitColorFountain(o,t),this.callbacks.onColorRestored?.(t),s&&this.startColorRevealShot(t,o)}startColorRevealShot(t,e){const s=new p,o=new p;t==="red"?(s.set(e.x+11,e.y+8.5,e.z+15),o.set(0,e.y+3.5,e.z-26)):t==="green"?(s.set(e.x+18,e.y+12.5,e.z+16),o.set(e.x-10,e.y+4.5,e.z+6)):t==="blue"?(s.set(e.x-15,e.y+11.5,e.z+18),o.set(e.x+18,e.y+5.5,e.z-16)):(s.set(e.x+16,e.y+10.5,e.z+18),o.set(e.x,e.y+2.8,e.z-2));const i=this.world.terrain.getHeightAt(s.x,s.z);s.y=Math.max(s.y,i+4),this.activeCutsceneTimer=3.6,this.callbacks.onCutsceneDof?.(.32),this.camera.startCinematicShot({position:s,lookAt:o,fov:51,duration:1.5,holdDuration:2,orbitSpeed:.14,autoRelease:!0,onComplete:()=>{this.activeCutsceneTimer=0,this.callbacks.onCutsceneDof?.(0)}})}refreshHUDInfo(){const t=this.isFinaleReady();if(this.hudInfo.finaleReady=t,this.hudInfo.isCutscene=this.activeCutsceneTimer>0,this.activeStitch){this.hudInfo.isStitching=!0,this.hudInfo.stitchProgress=this.activeStitch.progress,this.hudInfo.canUnravel=!1,this.hudInfo.promptText=this.formatStitchLabel(this.activeStitch,!0),this.hudInfo.promptKey="E";return}if(this.activeUnravel){this.hudInfo.isStitching=!0,this.hudInfo.stitchProgress=this.activeUnravel.progress,this.hudInfo.canUnravel=!0,this.hudInfo.promptText=`Unraveling ${this.activeUnravel.label}...`,this.hudInfo.promptKey="E";return}if(this.hudInfo.isStitching=!1,this.hudInfo.stitchProgress=0,this.hudInfo.canUnravel=!1,this.activeCutsceneTimer>0){this.hudInfo.promptText="",this.hudInfo.promptKey="";return}if(this.nearFinaleAltar){if(t)this.hudInfo.promptText="Offer The Last Thread",this.hudInfo.promptKey="E";else{const e=[];this.colorWaveState.unlocked.green||e.push("Green"),this.colorWaveState.unlocked.blue||e.push("Blue"),this.colorWaveState.unlocked.yellow||e.push("Yellow"),this.hudInfo.promptText=`Restore ${e.join(", ")} Shrine${e.length>1?"s":""} first`,this.hudInfo.promptKey=""}return}if(this.nearestStitch){this.hudInfo.promptText=this.formatStitchLabel(this.nearestStitch,!1),this.hudInfo.promptKey="E";return}if(this.nearestUnravel){this.hudInfo.promptText=`Unravel ${this.nearestUnravel.label}`,this.hudInfo.promptKey="E",this.hudInfo.canUnravel=!0;return}this.hudInfo.promptText="",this.hudInfo.promptKey=""}formatStitchLabel(t,e){const s=t.label.toLowerCase();return e?t.type==="shrine"?`Restoring ${t.label}...`:`Stitching ${t.label}...`:s.startsWith("stitch ")||s.startsWith("restore ")?t.label:t.type==="shrine"?`Restore ${t.label}`:`Stitch ${t.label}`}unlockColor(t,e=!1,s=!1){const o=this.world.stitchables.find(i=>i.colorChannel===t);if(o&&!o.restored&&(o.restored=!0,o.progress=1,o.onProgress?.(1),o.onComplete?.(),this.activateStitchableColliders(o)),s){if(o&&this.colorWaveState.origins[t].copy(o.position),this.colorWaveState.unlocked[t]=!0,this.colorWaveState.targets[t]=fo,this.colorWaveState.radii[t]=fo,t==="yellow")for(let i=0;i<this.world.villagers.length;i++)this.world.villagers[i].awakened=!0;this.audio.unlockLayer(t),this.callbacks.onColorRestored?.(t)}else this.triggerColorWave(t,o?.position,e)}unlockAllColors(t=!0){for(const e of Pe)this.unlockColor(e,!1,t)}stitchNearest(){if(this.player.getPosition(we),this.scanInteractables(we),this.nearestStitch&&!this.nearestStitch.restored)return this.startStitching(this.nearestStitch),!0;let t=null,e=14;for(const s of this.world.stitchables){if(s.restored)continue;const o=we.distanceTo(s.position);o<e&&(e=o,t=s)}return t?(this.startStitching(t),!0):!1}stitchById(t,e=!1){const s=this.world.stitchables.find(o=>o.id===t);return s?(e?this.completeStitchable(s,!1):this.startStitching(s),!0):!1}unravelById(t,e=!1){const s=this.world.unravelPuzzles.find(o=>o.id===t);return s?(e?this.completeUnravelPuzzle(s,!1):this.startUnraveling(s),!0):!1}applySaveData(t){this.cancelActiveWeaving();const e=new Set(t.restoredIds);for(const n of this.world.stitchables)e.has(n.id)&&this.completeStitchable(n,!0);const s=new Set(t.unraveledIds);for(const n of this.world.unravelPuzzles)s.has(n.id)&&this.completeUnravelPuzzle(n,!0);const o=new Set(t.collectedIds);let i=0;for(const n of this.world.skeins)o.has(n.id)&&(n.collected=!0,n.mesh.visible=!1,i++);this.hudInfo.skeinsCollected=i;for(const n of t.unlockedColors)this.unlockColor(n,!1,!0);this.audio.setColorLayers(this.colorWaveState.unlocked)}createSaveData(t,e){return{playerPos:[t.x,t.y,t.z],restoredIds:this.world.stitchables.filter(s=>s.restored).map(s=>s.id),unraveledIds:this.world.unravelPuzzles.filter(s=>s.unraveled).map(s=>s.id),collectedIds:this.world.skeins.filter(s=>s.collected).map(s=>s.id),unlockedColors:Pe.filter(s=>this.colorWaveState.unlocked[s]),playtimeSec:e,timestamp:Date.now()}}resetAll(){this.cancelActiveWeaving(),this.activeCutsceneTimer=0,this.redWaveStartedAt=-1;for(const t of this.world.stitchables)if(t.restored=!1,t.progress=0,t.onProgress?.(0),t.worldColliders)for(const e of t.worldColliders)e.active=!1;for(const t of this.world.unravelPuzzles)t.unraveled=!1,t.progress=0,t.meshGroup.visible=!0,t.meshGroup.scale.set(1,1,1),t.onProgress?.(0),t.worldCollider&&(t.worldCollider.active=!0);for(const t of this.world.skeins)t.collected=!1,t.mesh.visible=!0;this.hudInfo.skeinsCollected=0;for(const t of this.world.villagers)t.awakened=!1;this.colorWaveState.unlocked={red:!1,green:!1,blue:!1,yellow:!1},this.colorWaveState.radii={red:14,green:0,blue:0,yellow:0},this.colorWaveState.targets={red:14,green:0,blue:0,yellow:0},this.colorWaveState.origins.red.copy(this.world.spawnPosition),this.audio.setColorLayers(this.colorWaveState.unlocked)}dispose(){this.stitchRibbon.dispose(),this.goldStitchRibbon.dispose(),this.unravelRibbon.dispose(),this.stitchHeadOrb.traverse(t=>{t instanceof A&&(t.geometry.dispose(),t.material.dispose())}),this.crimsonYarnMat.dispose(),this.goldYarnMat.dispose(),this.unravelYarnMat.dispose(),this.particles.dispose(),this.scene.remove(this.fxGroup)}}const or=26.2,Be=64,xe=7,Zt=new p,ye=new p,Ie=new p,Bs=new p,Is=new p,es=new p,Gs=new p,ir=new p(0,1,0),nr=new p(1,0,0);function Vs(a,t,e){const s=B.clamp((e-a)/(t-a),0,1);return s*s*(3-2*s)}function Ge(a){const t=B.clamp(a,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}class ar{scene;world;player;stitchModel;camera;audio;colorWaveState;callbacks;active=!1;ended=!1;elapsed=0;caption="";crownBurstFired=!1;finaleGroup=new J;ascendingRibbonMesh;ascendingRibbonGeo;ascendingRibbonPos;ascendingRibbonNorm;ascendingRibbonMat;crownOrb;crownRing;crownLight;burstPoints;burstPositions;burstVelocities;burstCount=160;epilogueGroup=new J;epilogueYarnBall;epilogueMiniStitch;needleLeft;needleRight;epilogueLight;childLeftArm=null;childRightArm=null;childBasketBall=null;flyoverPosCurve;flyoverLookCurve;stitchStartPos=new p;stitchForwardPos=new p;epilogueAnchor=new p;epilogueYaw=-.55;constructor(t,e,s,o,i,n,r,l={}){this.scene=t,this.world=e,this.player=s,this.stitchModel=o,this.camera=i,this.audio=n,this.colorWaveState=r,this.callbacks=l,this.finaleGroup.name="FinaleDirectorFX",this.finaleGroup.visible=!1;const c=xe+1,h=(Be+1)*c;this.ascendingRibbonPos=new Float32Array(h*3),this.ascendingRibbonNorm=new Float32Array(h*3);const u=new Float32Array(h*2),f=[];for(let T=0;T<=Be;T++)for(let F=0;F<=xe;F++){const D=T*c+F;u[D*2]=T/Be*16,u[D*2+1]=F/xe}for(let T=0;T<Be;T++)for(let F=0;F<xe;F++){const D=T*c+F,L=(T+1)*c+F,H=(T+1)*c+(F+1),G=T*c+(F+1);f.push(D,L,G,L,H,G)}this.ascendingRibbonGeo=new Gt,this.ascendingRibbonGeo.setAttribute("position",new St(this.ascendingRibbonPos,3)),this.ascendingRibbonGeo.setAttribute("normal",new St(this.ascendingRibbonNorm,3)),this.ascendingRibbonGeo.setAttribute("uv",new St(u,2)),this.ascendingRibbonGeo.setIndex(f),this.ascendingRibbonMat=new re({color:"#c4241e",emissive:"#ff4a36",emissiveIntensity:1.35,roughness:.72,metalness:0}),this.ascendingRibbonMesh=new A(this.ascendingRibbonGeo,this.ascendingRibbonMat),this.ascendingRibbonMesh.frustumCulled=!1,this.ascendingRibbonMesh.visible=!1,Lt(this.ascendingRibbonMesh,{color:"#d42c22",rimColor:"#ffda7a",length:.045,layers:3,density:1,opacity:.65,colorChannel:"always"}),this.finaleGroup.add(this.ascendingRibbonMesh);const d=this.world.greatTreePosition.clone().add(new p(0,35,0));this.crownOrb=new A(new Mn(2.8,2),new Kt({color:"#ff9668",transparent:!0,opacity:0})),this.crownOrb.position.copy(d),this.finaleGroup.add(this.crownOrb),this.crownRing=new A(new Ft(4,.45,10,40),new Kt({color:"#ffe08a",transparent:!0,opacity:0})),this.crownRing.rotation.x=Math.PI/2,this.crownRing.position.copy(d),this.finaleGroup.add(this.crownRing),this.crownLight=new Xs("#ff8f66",0,90,1.4),this.crownLight.position.copy(d),this.finaleGroup.add(this.crownLight),this.burstPositions=new Float32Array(this.burstCount*3),this.burstVelocities=new Float32Array(this.burstCount*3);const m=new Float32Array(this.burstCount*3),g=[new V("#ff4f42"),new V("#ffd86e"),new V("#66e38f"),new V("#66ccff")];for(let T=0;T<this.burstCount;T++){const F=T/this.burstCount,D=Math.acos(1-2*F),L=Math.PI*(1+Math.sqrt(5))*T,H=7+T%7*2.2;this.burstVelocities[T*3]=Math.sin(D)*Math.cos(L)*H,this.burstVelocities[T*3+1]=Math.cos(D)*H*.75+2.8,this.burstVelocities[T*3+2]=Math.sin(D)*Math.sin(L)*H;const G=g[T%g.length];m[T*3]=G.r,m[T*3+1]=G.g,m[T*3+2]=G.b}const b=new Gt;b.setAttribute("position",new St(this.burstPositions,3)),b.setAttribute("color",new St(m,3)),this.burstPoints=new qs(b,new So({size:.95,vertexColors:!0,transparent:!0,opacity:0,depthWrite:!1,blending:Ye})),this.burstPoints.frustumCulled=!1,this.finaleGroup.add(this.burstPoints);const v=this.world.epilogueVillagerPosition?this.world.epilogueVillagerPosition.clone():new p(4.4,this.world.terrain.getHeightAt(4.4,15.2),15.2);v.y=this.world.terrain.getHeightAt(v.x,v.z),this.epilogueAnchor.copy(v);const x=this.world.villagers.find(T=>T.isChild);x&&(this.epilogueYaw=x.mesh.rotation.y,this.childLeftArm=x.mesh.getObjectByName("leftArm")??null,this.childRightArm=x.mesh.getObjectByName("rightArm")??null,this.childBasketBall=x.mesh.getObjectByName("finaleRedYarnBall")??null),this.epilogueGroup.position.copy(this.epilogueAnchor),this.epilogueGroup.rotation.y=this.epilogueYaw,this.epilogueGroup.visible=!1;const w=this.world.palette?.shrineChannelMats?.red??new re({color:"#c42428",emissive:"#6e1616",emissiveIntensity:.35,roughness:.88});this.epilogueYarnBall=new A(new ut(.088,16,14),w),this.epilogueYarnBall.position.set(.24,.088,.27),this.epilogueYarnBall.castShadow=!0,Lt(this.epilogueYarnBall,{color:"#c4241e",rimColor:"#ffd47a",length:.011,layers:2,density:1,opacity:.62,colorChannel:"always"});for(let T=0;T<4;T++){const F=new A(new Ft(.086,.013,6,18),w);F.rotation.set(T*.92,T*.65,.35),this.epilogueYarnBall.add(F)}this.epilogueGroup.add(this.epilogueYarnBall);const S=new re({color:"#b5804b",roughness:.58}),y=new re({color:"#d8b480",roughness:.45}),P=new dt(.008,.004,.34,8),M=new ut(.015,8,8);this.needleLeft=new A(P,S);const R=new A(M,y);R.position.y=-.17,this.needleLeft.add(R),this.needleLeft.position.set(-.125,.455,.225),this.needleLeft.rotation.set(.42,.15,-.68),this.needleRight=new A(P,S);const k=new A(M,y);k.position.y=-.17,this.needleRight.add(k),this.needleRight.position.set(.125,.455,.225),this.needleRight.rotation.set(.42,-.15,.68),this.epilogueGroup.add(this.needleLeft,this.needleRight),this.epilogueMiniStitch=this.buildMiniStitchFigure(w),this.epilogueMiniStitch.position.set(0,.46,.235),this.epilogueMiniStitch.scale.setScalar(.01),this.epilogueGroup.add(this.epilogueMiniStitch),this.epilogueLight=new Xs("#ffbd7a",1.6,5.5,1.8),this.epilogueLight.position.set(.08,1.05,.68),this.epilogueGroup.add(this.epilogueLight),this.finaleGroup.add(this.epilogueGroup),this.scene.add(this.finaleGroup),this.flyoverPosCurve=new pt([new p(-42,26,40),new p(-68,22,24),new p(-6,21,92),new p(64,24,36),new p(82,22,8),new p(24,18,26),new p(-12,26,-30),new p(18,46,-46)]),this.flyoverLookCurve=new pt([new p(-76,13,12),new p(-82,11,16),new p(-5,9,77),new p(96,12,-2),new p(106,16,-14),new p(0,10,12),new p(0,40,-102),new p(0,56,-102)])}buildMiniStitchFigure(t){const e=new J,s=new A(new ut(.11,14,12),t);s.scale.set(.95,1.15,.88),s.position.y=.12,Lt(s,{color:"#c4241e",rimColor:"#ffd47a",length:.01,layers:2,density:1,opacity:.6,colorChannel:"always"}),e.add(s);const o=new A(new ut(.1,14,12),t);o.position.y=.28,Lt(o,{color:"#c4241e",rimColor:"#ffd47a",length:.01,layers:2,density:1,opacity:.62,colorChannel:"always"}),e.add(o);const i=new re({color:"#181414",roughness:.15}),n=new A(new ut(.02,8,8),i);n.position.set(-.036,.29,.088);const r=n.clone();r.position.x=.036,e.add(n,r);const l=new Ue(.026,.09,4,8),c=new A(l,t);c.position.set(-.11,.14,.02),c.rotation.z=.45;const h=new A(l,t);return h.position.set(.11,.14,.02),h.rotation.z=-.45,e.add(c,h),e}isActive(){return this.active}isEnded(){return this.ended}getCaption(){return this.caption}getElapsed(){return this.elapsed}start(){this.active=!0,this.ended=!1,this.elapsed=0,this.caption="",this.crownBurstFired=!1;const t=["green","blue","yellow"];for(const f of t)this.colorWaveState.unlocked[f]=!0,this.colorWaveState.targets[f]=260,this.colorWaveState.radii[f]=260;for(let f=0;f<this.world.villagers.length;f++)this.world.villagers[f].awakened=!0;const e=this.world.finaleAltarPosition,s=this.world.greatTreePosition,o=new p(s.x-e.x,0,s.z-e.z).normalize(),i=e.x-o.x*2.1,n=e.z-o.z*2.1,r=this.world.terrain.getHeightAt(i,n);this.stitchStartPos.set(i,r,n);const l=e.x-o.x*.2,c=e.z-o.z*.2,h=this.world.terrain.getHeightAt(l,c);this.stitchForwardPos.set(l,h,c);const u=Math.atan2(o.x,o.z);this.player.setControlEnabled(!1),this.player.teleport(i,r,n,u),this.player.setForcedAnimState("idle",0),this.stitchModel.setUnravelProgress(0),this.camera.exitPointerLock(),this.finaleGroup.visible=!0,this.audio.setFinaleMode(!0,0),this.evaluateAtTime(0)}stop(t=!0){!this.active&&!this.ended||(this.active=!1,this.ended=!1,this.caption="",this.finaleGroup.visible=!1,this.ascendingRibbonMesh.visible=!1,this.epilogueGroup.visible=!1,this.audio.setFinaleMode(!1,0),this.callbacks.onCutsceneDof?.(0),this.childLeftArm&&this.childLeftArm.rotation.set(0,0,0),this.childRightArm&&this.childRightArm.rotation.set(0,0,0),this.childBasketBall&&(this.childBasketBall.visible=!0),t&&(this.stitchModel.setUnravelProgress(0),this.stitchModel.setStitchGlow(0),this.player.setForcedAnimState(null,0),this.player.setControlEnabled(!0),this.camera.releaseCinematic(.6)))}update(t){if(!this.active)return;const e=Math.min(t,.08);this.elapsed+=e,this.evaluateAtTime(this.elapsed)}setTime(t){this.active||this.start(),this.elapsed=Math.max(0,t),this.audio.setFinaleMode(!0,this.elapsed),this.evaluateAtTime(this.elapsed)}evaluateAtTime(t){const e=this.world.finaleAltarPosition,s=this.world.greatTreePosition;if(this.world.greatTree?.altarSocket){this.world.greatTree.altarSocket.rotation.z=t*.9;const g=1+.08*Math.sin(t*4);this.world.greatTree.altarSocket.scale.setScalar(g)}if(t<6){const g=t/6,b=Ge(g);this.player.setForcedAnimState("idle",0),this.stitchModel.setUnravelProgress(0),this.stitchModel.root.position.copy(this.stitchStartPos),this.ascendingRibbonMesh.visible=!1,this.epilogueGroup.visible=!1,this.updateCrownBloom(0);const v=-.68+b*1.18,x=6.2+b*1.2;Zt.set(this.stitchStartPos.x+Math.sin(v)*x,this.stitchStartPos.y+1.85+b*1.1,this.stitchStartPos.z+Math.cos(v)*x),ye.set(B.lerp(this.stitchStartPos.x,s.x,.35),this.stitchStartPos.y+2.2+b*3.8,B.lerp(this.stitchStartPos.z,s.z,.42)),this.camera.setCameraPose(Zt,ye,48),this.callbacks.onCutsceneDof?.(.36),this.caption=t>=.45&&t<=5.7?"One last red thread is missing...":"";return}if(t<13){const g=t-6,b=Ge(Math.min(1,g/1.4));Ie.lerpVectors(this.stitchStartPos,this.stitchForwardPos,b),this.stitchModel.root.position.copy(Ie);const v=Vs(.9,5.7,g);this.player.setForcedAnimState(g<.7?"walk":"unravel",v),this.stitchModel.setUnravelProgress(v),this.stitchModel.setStitchGlow(.4+v*1.6);const x=Vs(1.1,6.2,g);x>.01?this.updateAscendingRibbon(Ie,s,x,t):this.ascendingRibbonMesh.visible=!1;const w=Math.max(0,g-6);this.updateCrownBloom(w),w>.05&&!this.crownBurstFired&&(this.crownBurstFired=!0,this.colorWaveState.origins.red.copy(s),this.colorWaveState.unlocked.red=!0,this.colorWaveState.targets.red=260,this.audio.playColorWave("red"));const S=Ge(Vs(0,6.6,g)),y=B.lerp(5.4,18,S),P=e.y+B.lerp(3.2,21,S),M=e.z+B.lerp(16,40,S);Zt.set(y,Math.max(P,this.world.terrain.getHeightAt(y,M)+2.8),M),ye.set(B.lerp(Ie.x,s.x,.5+S*.5),B.lerp(Ie.y+3.4,s.y+29,S),B.lerp(Ie.z-4,s.z,S)),this.camera.setCameraPose(Zt,ye,B.lerp(48,55,S)),this.callbacks.onCutsceneDof?.(B.lerp(.32,.12,S)),this.epilogueGroup.visible=!1,this.caption=g>=.45&&g<=6.2?"To mend a fading world, one must give their own thread.":"";return}if(this.colorWaveState.unlocked.red=!0,this.colorWaveState.targets.red=260,this.colorWaveState.radii.red=Math.max(this.colorWaveState.radii.red,260),this.stitchModel.setUnravelProgress(1),this.updateAscendingRibbon(this.stitchForwardPos,s,1,t),this.updateCrownBloom(t-12),t<21){const g=(t-13)/8,b=B.clamp(g,0,1);this.flyoverPosCurve.getPoint(b,Zt),this.flyoverLookCurve.getPoint(b,ye);const v=this.world.terrain.getHeightAt(Zt.x,Zt.z);Zt.y=Math.max(Zt.y,v+5),this.camera.setCameraPose(Zt,ye,54),this.callbacks.onCutsceneDof?.(.12),this.epilogueGroup.visible=!1,t>=13.4&&t<17.2?this.caption="Color returns to every valley, forest, and shore...":t>=17.5&&t<20.6?this.caption="Every seam mended. Every heart awakened.":this.caption="";return}this.epilogueGroup.visible=!0;const o=Math.min(1,(t-21)/5),i=Ge(Vs(.08,.88,o)),n=Math.sin(t*7.5);this.childLeftArm&&this.childLeftArm.rotation.set(-.78+n*.08,.18,-.22),this.childRightArm&&this.childRightArm.rotation.set(-.78-n*.08,-.18,.22),this.childBasketBall&&this.childBasketBall.scale.setScalar(Math.max(.45,1-i*.52)),this.epilogueYarnBall.rotation.z=-t*1.1,this.epilogueYarnBall.rotation.x=t*.55,this.needleLeft.rotation.z=-.68+n*.12,this.needleRight.rotation.z=.68-n*.12,this.needleLeft.position.y=.455+n*.014,this.needleRight.position.y=.455-n*.014;const r=Math.max(.01,i*.72);this.epilogueMiniStitch.scale.setScalar(r),this.epilogueMiniStitch.position.y=.44+i*.06,this.epilogueMiniStitch.rotation.y=Math.sin(t*1.3)*.22,this.epilogueLight.intensity=1.45+.45*Math.sin(t*3.5);const l=Ge(o),c=Math.sin(this.epilogueYaw),h=Math.cos(this.epilogueYaw),u=B.lerp(.85,.45,l),f=B.lerp(1.12,.88,l),d=B.lerp(2.55,1.72,l);Zt.set(this.epilogueAnchor.x+u*h+d*c,this.epilogueAnchor.y+f,this.epilogueAnchor.z-u*c+d*h);const m=.18;ye.set(this.epilogueAnchor.x+m*c,this.epilogueAnchor.y+.54,this.epilogueAnchor.z+m*h),this.camera.setCameraPose(Zt,ye,40),this.callbacks.onCutsceneDof?.(.45),t>=or?(this.caption="",this.ended||(this.ended=!0,this.callbacks.onComplete?.())):this.caption=t>=21.35&&t<=25.65?"And somewhere in the warmth of the village, a new thread begins...":""}updateAscendingRibbon(t,e,s,o){const i=[],r=Math.max(2,Math.floor(s*22));for(let h=0;h<=r;h++){const u=h/22;if(u<.18){const f=u/.18,d=new p().lerpVectors(new p(t.x,t.y+1,t.z),new p(e.x,e.y+4.5,e.z+6.4),Ge(f));d.y+=Math.sin(f*Math.PI)*1.6,i.push(d)}else{const f=(u-.18)/.82,d=f*Math.PI*2*2.5+.35,m=B.lerp(6.4,4.4,f)+Math.sin(f*Math.PI*4)*.4,g=e.y+4.2+f*31;i.push(new p(e.x+Math.cos(d)*m,g,e.z+Math.sin(d)*m))}}if(i.length<2){this.ascendingRibbonMesh.visible=!1;return}const l=new pt(i),c=xe+1;for(let h=0;h<=Be;h++){const u=h/Be;l.getPoint(u,Bs),l.getTangent(u,Is).normalize();const f=Math.abs(Is.y)>.92?nr:ir;es.crossVectors(Is,f).normalize(),Gs.crossVectors(Is,es).normalize();const d=(.28+.16*Math.sin(u*Math.PI))*(1+.15*Math.sin(u*22-o*9));for(let m=0;m<=xe;m++){const g=m/xe*Math.PI*2+u*10-o*4,b=Math.cos(g),v=Math.sin(g),x=es.x*b+Gs.x*v,w=es.y*b+Gs.y*v,S=es.z*b+Gs.z*v,y=(h*c+m)*3;this.ascendingRibbonPos[y]=Bs.x+x*d,this.ascendingRibbonPos[y+1]=Bs.y+w*d,this.ascendingRibbonPos[y+2]=Bs.z+S*d,this.ascendingRibbonNorm[y]=x,this.ascendingRibbonNorm[y+1]=w,this.ascendingRibbonNorm[y+2]=S}}this.ascendingRibbonGeo.attributes.position.needsUpdate=!0,this.ascendingRibbonGeo.attributes.normal.needsUpdate=!0,this.ascendingRibbonMesh.visible=!0}updateCrownBloom(t){const e=this.crownOrb.material,s=this.crownRing.material,o=this.burstPoints.material;if(t<=0){e.opacity=0,s.opacity=0,o.opacity=0,this.crownLight.intensity=0;return}const i=Math.exp(-t*.75),n=1+Math.min(3.5,t*2.2)*i+.55;this.crownOrb.scale.setScalar(n),e.opacity=B.clamp(.45+i*.5,0,.92);const r=1+t*6.5;this.crownRing.scale.setScalar(r),s.opacity=B.clamp(Math.exp(-t*.85)*.9,0,.9),this.crownLight.intensity=6.5+i*16;const l=this.crownOrb.position,c=Math.min(t,6);for(let h=0;h<this.burstCount;h++){const u=this.burstVelocities[h*3],f=this.burstVelocities[h*3+1],d=this.burstVelocities[h*3+2],m=1-Math.exp(-c*.75);this.burstPositions[h*3]=l.x+u*m*2.4,this.burstPositions[h*3+1]=l.y+f*m*2.1-.55*c*c,this.burstPositions[h*3+2]=l.z+d*m*2.4}this.burstPoints.geometry.attributes.position.needsUpdate=!0,o.opacity=B.clamp(Math.exp(-Math.max(0,t-1.2)*.45),0,.95)}dispose(){this.ascendingRibbonGeo.dispose(),this.ascendingRibbonMat.dispose(),this.crownOrb.geometry.dispose(),this.crownOrb.material.dispose(),this.crownRing.geometry.dispose(),this.crownRing.material.dispose(),this.burstPoints.geometry.dispose(),this.burstPoints.material.dispose(),this.scene.remove(this.finaleGroup)}}const Si=2*Math.PI*18,ss=`
  <svg class="tlt-corner-stitch tl" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
  <svg class="tlt-corner-stitch tr" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
  <svg class="tlt-corner-stitch bl" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
  <svg class="tlt-corner-stitch br" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
`,rr=`
  <svg class="tlt-spool-svg" viewBox="0 0 96 96" aria-hidden="true">
    <defs>
      <radialGradient id="tlt-yarn-grad" cx="38%" cy="34%" r="66%">
        <stop offset="0%" stop-color="#e35656" />
        <stop offset="58%" stop-color="#c83737" />
        <stop offset="100%" stop-color="#8b2121" />
      </radialGradient>
      <linearGradient id="tlt-wood-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#b98a62" />
        <stop offset="100%" stop-color="#6b472d" />
      </linearGradient>
    </defs>
    <!-- Outer stitched linen ring -->
    <circle cx="48" cy="48" r="44" fill="none" stroke="rgba(92, 68, 48, 0.34)" stroke-width="1.5" stroke-dasharray="4 4" />
    <!-- Wound crimson yarn body -->
    <circle cx="48" cy="48" r="34" fill="url(#tlt-yarn-grad)" />
    <!-- Sweeping yarn plies -->
    <path d="M20 35 C34 21, 62 21, 76 35" fill="none" stroke="rgba(255,233,220,0.42)" stroke-width="3" stroke-linecap="round" />
    <path d="M16 48 C34 33, 62 33, 80 48" fill="none" stroke="rgba(255,233,220,0.48)" stroke-width="3.2" stroke-linecap="round" />
    <path d="M20 62 C36 47, 60 47, 76 62" fill="none" stroke="rgba(255,233,220,0.38)" stroke-width="2.8" stroke-linecap="round" />
    <path d="M28 73 C41 62, 55 62, 68 73" fill="none" stroke="rgba(90,18,18,0.42)" stroke-width="2.4" stroke-linecap="round" />
    <!-- Wooden center button core -->
    <circle cx="48" cy="48" r="12" fill="url(#tlt-wood-grad)" stroke="#f6ebd9" stroke-width="1.8" />
    <circle cx="44.2" cy="44.2" r="1.7" fill="#3a2314" />
    <circle cx="51.8" cy="44.2" r="1.7" fill="#3a2314" />
    <circle cx="44.2" cy="51.8" r="1.7" fill="#3a2314" />
    <circle cx="51.8" cy="51.8" r="1.7" fill="#3a2314" />
    <path d="M44.2 44.2 L51.8 51.8 M51.8 44.2 L44.2 51.8" stroke="#f5e6d2" stroke-width="1.2" stroke-linecap="round" />
  </svg>
`;class lr{container;callbacks;settings;hasSave;isTouchDevice;activeSubModal="none";currentMode="loading";lastBiome=null;lastSkeinsCollected=-1;lastSkeinsTotal=-1;lastUnlocked={red:!1,green:!1,blue:!1,yellow:!1};lastPromptKey="";lastPromptText="";lastIsStitching=!1;lastStitchProgress=-1;lastReticleVisible=!1;lastIsSwinging=!1;lastFps=-1;lastLoadingPct=-1;lastLoadingStage="";lastFinaleCaption="";lastFinaleEnded=!1;lastToastProp="";pointerHintShownOnce=!1;biomeBannerTimer=null;skeinPulseTimer=null;medallionPulseTimer=null;toastTimer=null;pointerHintTimer=null;touchState={moveX:0,moveY:0,lookDeltaX:0,lookDeltaY:0,jump:!1,sprint:!1,interact:!1,grapple:!1};joystickPointerId=null;lookPointerId=null;lookLastX=0;lookLastY=0;onKeyDownBound;onFullscreenChangeBound;onPointerLockChangeBound;onWindowPointerDownBound;loadingEl;loadingFillEl;loadingStageEl;loadingPctEl;menuEl;menuContinueBtn;menuPlayBtn;menuPlayLabelEl;hudEl;medallionEl;spoolNodes;skeinPillEl;skeinCountEl;biomeBannerEl;biomePrimaryEl;biomeSecondaryEl;fpsBadgeEl;fpsValueEl;reticleEl;promptPillEl;promptKeyEl;promptTextEl;weaveRingFgEl;toastEl;pointerHintEl;pauseBackdropEl;confirmResetBoxEl;settingsBackdropEl;presetButtons;shadowButtons;microfiberSlider;microfiberValEl;postProcToggle;masterVolSlider;masterVolValEl;musicVolSlider;musicVolValEl;sfxVolSlider;sfxVolValEl;sensSlider;sensValEl;showFpsToggle;fullscreenBtn;controlsBackdropEl;creditsBackdropEl;letterboxTopEl;letterboxBottomEl;finaleCaptionEl;finaleCardEl;touchLayerEl;joystickBaseEl;joystickKnobEl;touchLookZoneEl;touchInteractBtn;touchGrappleBtn;constructor(t,e,s,o){this.container=t,this.settings={...e},this.hasSave=s,this.callbacks=o,this.isTouchDevice=typeof window<"u"&&(window.matchMedia?.("(pointer: coarse)").matches||"ontouchstart"in window||navigator.maxTouchPoints>0),this.buildDOM(),this.syncSettingsControls(),this.syncSaveButtons(),this.syncFpsVisibility(),this.syncFullscreenLabel(),this.onKeyDownBound=i=>this.handleKeyDown(i),this.onFullscreenChangeBound=()=>this.syncFullscreenLabel(),this.onPointerLockChangeBound=()=>{document.pointerLockElement&&this.hidePointerHint()},this.onWindowPointerDownBound=()=>{this.currentMode==="playing"&&this.hidePointerHint()},window.addEventListener("keydown",this.onKeyDownBound,!0),document.addEventListener("fullscreenchange",this.onFullscreenChangeBound),document.addEventListener("pointerlockchange",this.onPointerLockChangeBound),window.addEventListener("pointerdown",this.onWindowPointerDownBound,{passive:!0})}setHasSave(t){this.hasSave!==t&&(this.hasSave=t,this.syncSaveButtons())}setSettings(t){this.settings={...t},this.syncSettingsControls(),this.syncFpsVisibility()}openSettings(){this.setSubModal("settings")}closeSettings(){this.activeSubModal==="settings"&&this.setSubModal("none")}isSubModalOpen(){return this.activeSubModal!=="none"}showToast(t,e=2700){t&&(this.toastEl.textContent=t,this.toastEl.classList.add("is-visible"),this.toastTimer!==null&&window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toastEl.classList.remove("is-visible"),this.toastTimer=null},e))}updateHUD(t){if(typeof t.hasSave=="boolean"&&t.hasSave!==this.hasSave&&(this.hasSave=t.hasSave,this.syncSaveButtons()),t.mode==="loading"){const h=Math.max(0,Math.min(100,Math.round(t.loadingProgress*100)));h!==this.lastLoadingPct&&(this.lastLoadingPct=h,this.loadingFillEl.style.width=`${h}%`,this.loadingPctEl.textContent=`${h}%`),t.loadingStage!==this.lastLoadingStage&&(this.lastLoadingStage=t.loadingStage,this.loadingStageEl.textContent=t.loadingStage||"Spinning wool fibers...")}t.mode!==this.currentMode&&(this.handleModeTransition(this.currentMode,t.mode),this.currentMode=t.mode);let e=!1;for(const h of Pe){const u=!!t.unlockedColors[h];if(u!==this.lastUnlocked[h]){this.lastUnlocked[h]=u;const f=this.spoolNodes[h];f.classList.toggle("is-lit",u),f.classList.toggle("is-dormant",!u),u&&(e=!0)}}if(e&&t.mode==="playing"&&this.pulseMedallion(),t.skeinsCollected!==this.lastSkeinsCollected||t.skeinsTotal!==this.lastSkeinsTotal){const h=this.lastSkeinsCollected>=0&&t.skeinsCollected>this.lastSkeinsCollected;this.lastSkeinsCollected=t.skeinsCollected,this.lastSkeinsTotal=t.skeinsTotal,this.skeinCountEl.textContent=`${t.skeinsCollected} / ${t.skeinsTotal}`,h&&this.pulseSkeinPill()}if(t.mode==="playing"&&t.biome!==this.lastBiome&&(this.lastBiome=t.biome,this.showBiomeBanner(t.biome,t.biomeTitle)),this.settings.showFps){const h=Math.max(0,Math.round(t.fps));h!==this.lastFps&&(this.lastFps=h,this.fpsValueEl.textContent=`${h}`)}const s=t.mode==="playing";let o=t.promptKey,i=t.promptText;!i&&t.isSwinging?(o="RMB",i="Release Thread"):!i&&t.grappleAvailable&&(o="LMB",i="Grapple Thread"),s&&i?(o!==this.lastPromptKey&&(this.lastPromptKey=o,this.promptKeyEl.textContent=o||"E"),i!==this.lastPromptText&&(this.lastPromptText=i,this.promptTextEl.textContent=i),this.promptPillEl.classList.add("is-visible")):(this.lastPromptText!==""&&(this.lastPromptText=""),this.promptPillEl.classList.remove("is-visible"));const n=s&&(t.isStitching||t.stitchProgress>.005&&t.stitchProgress<.999);if(n!==this.lastIsStitching&&(this.lastIsStitching=n,this.promptPillEl.classList.toggle("is-stitching",n)),n){const h=Math.max(0,Math.min(1,t.stitchProgress));Math.abs(h-this.lastStitchProgress)>.004&&(this.lastStitchProgress=h,this.weaveRingFgEl.style.strokeDashoffset=`${Si*(1-h)}`)}else this.lastStitchProgress!==0&&(this.lastStitchProgress=0,this.weaveRingFgEl.style.strokeDashoffset=`${Si}`);const r=s&&(t.grappleAvailable||t.isSwinging);r!==this.lastReticleVisible&&(this.lastReticleVisible=r,this.reticleEl.classList.toggle("is-visible",r),this.touchGrappleBtn.classList.toggle("is-highlighted",r)),t.isSwinging!==this.lastIsSwinging&&(this.lastIsSwinging=t.isSwinging,this.reticleEl.classList.toggle("is-swinging",t.isSwinging)),this.isTouchDevice&&this.touchInteractBtn.classList.toggle("is-highlighted",s&&!!(t.promptText||t.canUnravel||t.isStitching)),t.toastMessage&&t.toastMessage!==this.lastToastProp?(this.lastToastProp=t.toastMessage,this.showToast(t.toastMessage)):t.toastMessage||(this.lastToastProp="");const l=t.mode==="finale"||t.mode==="cutscene"?t.finaleCaption:"";l!==this.lastFinaleCaption&&(this.lastFinaleCaption=l,l&&!t.finaleEnded?(this.finaleCaptionEl.textContent=l,this.finaleCaptionEl.classList.add("is-visible")):this.finaleCaptionEl.classList.remove("is-visible"));const c=t.mode==="finale"&&!!t.finaleEnded;c!==this.lastFinaleEnded&&(this.lastFinaleEnded=c,this.finaleCardEl.classList.toggle("is-visible",c),c&&this.finaleCaptionEl.classList.remove("is-visible"))}dispose(){window.removeEventListener("keydown",this.onKeyDownBound,!0),document.removeEventListener("fullscreenchange",this.onFullscreenChangeBound),document.removeEventListener("pointerlockchange",this.onPointerLockChangeBound),window.removeEventListener("pointerdown",this.onWindowPointerDownBound),this.biomeBannerTimer!==null&&window.clearTimeout(this.biomeBannerTimer),this.skeinPulseTimer!==null&&window.clearTimeout(this.skeinPulseTimer),this.medallionPulseTimer!==null&&window.clearTimeout(this.medallionPulseTimer),this.toastTimer!==null&&window.clearTimeout(this.toastTimer),this.pointerHintTimer!==null&&window.clearTimeout(this.pointerHintTimer),this.container.innerHTML=""}handleModeTransition(t,e){this.loadingEl.classList.toggle("is-hidden",e!=="loading"),this.menuEl.classList.toggle("is-visible",e==="menu"),this.hudEl.classList.toggle("is-visible",e==="playing");const s=e==="paused";this.pauseBackdropEl.classList.toggle("is-open",s&&this.activeSubModal==="none"),s||this.confirmResetBoxEl.classList.remove("is-open"),(e==="playing"||e==="cutscene"||e==="finale")&&this.activeSubModal!=="none"&&this.setSubModal("none");const o=e==="cutscene"||e==="finale";this.letterboxTopEl.classList.toggle("is-active",o),this.letterboxBottomEl.classList.toggle("is-active",o);const i=this.isTouchDevice&&e==="playing";this.touchLayerEl.classList.toggle("is-active",i),i||this.resetTouchInput(),e==="playing"&&!this.isTouchDevice&&!this.pointerHintShownOnce&&!document.pointerLockElement?(this.pointerHintShownOnce=!0,this.showPointerHint()):e!=="playing"&&this.hidePointerHint(),e==="menu"&&t!=="loading"&&(this.lastBiome=null)}setSubModal(t){this.activeSubModal=t,this.settingsBackdropEl.classList.toggle("is-open",t==="settings"),this.controlsBackdropEl.classList.toggle("is-open",t==="controls"),this.creditsBackdropEl.classList.toggle("is-open",t==="credits"),this.menuEl.classList.toggle("is-obstructed",this.currentMode==="menu"&&t!=="none"),this.currentMode==="paused"&&this.pauseBackdropEl.classList.toggle("is-open",t==="none")}handleKeyDown(t){t.key==="Escape"&&this.activeSubModal!=="none"&&(t.preventDefault(),t.stopImmediatePropagation(),this.setSubModal("none"))}showBiomeBanner(t,e){const s=yo[t];let o=s?.en??e,i=s?.ru??"";if(e&&e.includes("•")){const n=e.split("•").map(r=>r.trim());n[0]&&(o=n[0]),n[1]&&(i=n[1])}this.biomePrimaryEl.textContent=o,this.biomeSecondaryEl.textContent=i,this.biomeSecondaryEl.style.display=i?"":"none",this.biomeBannerEl.classList.add("is-visible"),this.biomeBannerTimer!==null&&window.clearTimeout(this.biomeBannerTimer),this.biomeBannerTimer=window.setTimeout(()=>{this.biomeBannerEl.classList.remove("is-visible"),this.biomeBannerTimer=null},3500)}pulseSkeinPill(){this.skeinPillEl.classList.add("is-pulsing"),this.skeinPulseTimer!==null&&window.clearTimeout(this.skeinPulseTimer),this.skeinPulseTimer=window.setTimeout(()=>{this.skeinPillEl.classList.remove("is-pulsing"),this.skeinPulseTimer=null},2200)}pulseMedallion(){this.medallionEl.classList.remove("is-pulsing"),this.medallionEl.offsetWidth,this.medallionEl.classList.add("is-pulsing"),this.medallionPulseTimer!==null&&window.clearTimeout(this.medallionPulseTimer),this.medallionPulseTimer=window.setTimeout(()=>{this.medallionEl.classList.remove("is-pulsing"),this.medallionPulseTimer=null},1200)}showPointerHint(){this.pointerHintEl.classList.add("is-visible"),this.pointerHintTimer!==null&&window.clearTimeout(this.pointerHintTimer),this.pointerHintTimer=window.setTimeout(()=>{this.hidePointerHint()},4500)}hidePointerHint(){this.pointerHintEl.classList.remove("is-visible"),this.pointerHintTimer!==null&&(window.clearTimeout(this.pointerHintTimer),this.pointerHintTimer=null)}emitSettingsChange(){this.syncSettingsControls(),this.syncFpsVisibility(),this.callbacks.onSettingsChange({...this.settings})}applyPreset(t){const e=Zs[t];this.settings.graphicsPreset=t,this.settings.microfiberDensity=e.microfiberDensity,this.settings.shadowQuality=e.shadowQuality,this.settings.postProcessing=e.postProcessing,this.emitSettingsChange()}syncSettingsControls(){["low","medium","high","ultra"].forEach(t=>{this.presetButtons[t].classList.toggle("is-active",this.settings.graphicsPreset===t),this.presetButtons[t].setAttribute("aria-pressed",String(this.settings.graphicsPreset===t))}),["off","low","medium","high"].forEach(t=>{this.shadowButtons[t].classList.toggle("is-active",this.settings.shadowQuality===t),this.shadowButtons[t].setAttribute("aria-pressed",String(this.settings.shadowQuality===t))}),this.microfiberSlider.value=String(this.settings.microfiberDensity),this.microfiberValEl.textContent=`${Math.round(this.settings.microfiberDensity*100)}%`,this.postProcToggle.classList.toggle("is-on",this.settings.postProcessing),this.postProcToggle.setAttribute("aria-checked",String(this.settings.postProcessing)),this.masterVolSlider.value=String(this.settings.masterVolume),this.masterVolValEl.textContent=`${Math.round(this.settings.masterVolume*100)}%`,this.musicVolSlider.value=String(this.settings.musicVolume),this.musicVolValEl.textContent=`${Math.round(this.settings.musicVolume*100)}%`,this.sfxVolSlider.value=String(this.settings.sfxVolume),this.sfxVolValEl.textContent=`${Math.round(this.settings.sfxVolume*100)}%`,this.sensSlider.value=String(this.settings.mouseSensitivity),this.sensValEl.textContent=`${this.settings.mouseSensitivity.toFixed(2)}×`,this.showFpsToggle.classList.toggle("is-on",this.settings.showFps),this.showFpsToggle.setAttribute("aria-checked",String(this.settings.showFps))}syncSaveButtons(){this.hasSave?(this.menuContinueBtn.style.display="",this.menuPlayBtn.classList.remove("tlt-btn-primary"),this.menuPlayLabelEl.textContent="New Journey"):(this.menuContinueBtn.style.display="none",this.menuPlayBtn.classList.add("tlt-btn-primary"),this.menuPlayLabelEl.textContent="Play")}syncFpsVisibility(){this.fpsBadgeEl.classList.toggle("is-visible",this.settings.showFps)}syncFullscreenLabel(){const t=!!document.fullscreenElement;this.fullscreenBtn.textContent=t?"Exit Fullscreen":"Enter Fullscreen"}async toggleFullscreen(){try{document.fullscreenElement?await document.exitFullscreen?.():await document.documentElement.requestFullscreen?.()}catch{this.showToast("Fullscreen unavailable in this window")}this.syncFullscreenLabel()}emitTouchInput(){this.callbacks.onTouchInput?.({...this.touchState}),this.touchState.lookDeltaX=0,this.touchState.lookDeltaY=0}resetTouchInput(){this.joystickPointerId=null,this.lookPointerId=null,this.joystickBaseEl.classList.remove("is-dragging"),this.joystickKnobEl.style.transform="translate(0px, 0px)",this.touchState={moveX:0,moveY:0,lookDeltaX:0,lookDeltaY:0,jump:!1,sprint:!1,interact:!1,grapple:!1},this.emitTouchInput()}wireTouchControls(){const e=(n,r)=>{const l=this.joystickBaseEl.getBoundingClientRect(),c=l.left+l.width*.5,h=l.top+l.height*.5;let u=n-c,f=r-h;const d=Math.hypot(u,f);d>38&&(u=u/d*38,f=f/d*38),this.joystickKnobEl.style.transform=`translate(${u}px, ${f}px)`;const m=u/38,g=f/38;this.touchState.moveX=Math.abs(m)<.08?0:m,this.touchState.moveY=Math.abs(g)<.08?0:-g,this.emitTouchInput()};this.joystickBaseEl.addEventListener("pointerdown",n=>{this.joystickPointerId===null&&(this.joystickPointerId=n.pointerId,this.joystickBaseEl.setPointerCapture(n.pointerId),this.joystickBaseEl.classList.add("is-dragging"),e(n.clientX,n.clientY))}),this.joystickBaseEl.addEventListener("pointermove",n=>{n.pointerId===this.joystickPointerId&&e(n.clientX,n.clientY)});const s=n=>{n.pointerId===this.joystickPointerId&&(this.joystickPointerId=null,this.joystickBaseEl.classList.remove("is-dragging"),this.joystickKnobEl.style.transform="translate(0px, 0px)",this.touchState.moveX=0,this.touchState.moveY=0,this.emitTouchInput())};this.joystickBaseEl.addEventListener("pointerup",s),this.joystickBaseEl.addEventListener("pointercancel",s),this.touchLookZoneEl.addEventListener("pointerdown",n=>{this.lookPointerId===null&&(this.lookPointerId=n.pointerId,this.lookLastX=n.clientX,this.lookLastY=n.clientY,this.touchLookZoneEl.setPointerCapture(n.pointerId))}),this.touchLookZoneEl.addEventListener("pointermove",n=>{n.pointerId===this.lookPointerId&&(this.touchState.lookDeltaX=n.clientX-this.lookLastX,this.touchState.lookDeltaY=n.clientY-this.lookLastY,this.lookLastX=n.clientX,this.lookLastY=n.clientY,this.emitTouchInput())});const o=n=>{n.pointerId===this.lookPointerId&&(this.lookPointerId=null)};this.touchLookZoneEl.addEventListener("pointerup",o),this.touchLookZoneEl.addEventListener("pointercancel",o);const i=(n,r)=>{const l=this.touchLayerEl.querySelector(n);l.addEventListener("pointerdown",h=>{h.stopPropagation(),l.setPointerCapture(h.pointerId),l.classList.add("is-pressed"),this.touchState[r]=!0,this.emitTouchInput()});const c=h=>{h.stopPropagation(),l.classList.remove("is-pressed"),this.touchState[r]=!1,this.emitTouchInput()};return l.addEventListener("pointerup",c),l.addEventListener("pointercancel",c),l};i('[data-touch="jump"]',"jump"),i('[data-touch="sprint"]',"sprint"),this.touchInteractBtn=i('[data-touch="interact"]',"interact"),this.touchGrappleBtn=i('[data-touch="grapple"]',"grapple")}buildDOM(){this.container.innerHTML=`
      <!-- 1. LOADING SCREEN -->
      <section class="tlt-loading tlt-linen-texture" data-role="loading" aria-label="Loading world">
        <div class="tlt-loading-frame">
          <div class="tlt-spool-wrap">${rr}</div>
          <h1 class="tlt-loading-title">THE LAST THREAD</h1>
          <p class="tlt-loading-subtitle">A Handcrafted World of Yarn</p>
          <div class="tlt-knit-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100">
            <div class="tlt-knit-progress-fill" data-role="loading-fill"></div>
          </div>
          <div class="tlt-loading-meta">
            <span class="tlt-loading-stage" data-role="loading-stage">Spinning wool fibers...</span>
            <span class="tlt-loading-pct" data-role="loading-pct">0%</span>
          </div>
        </div>
      </section>

      <!-- 2. MAIN MENU -->
      <section class="tlt-menu" data-role="menu" aria-label="Main Menu">
        <div class="tlt-menu-main">
          <div class="tlt-menu-emblem" aria-hidden="true">
            <svg class="tlt-emblem-thread" viewBox="0 0 48 16">
              <path d="M2 10 C12 2, 22 14, 34 6 C39 3, 43 5, 46 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
            <span class="tlt-menu-dots">
              <span class="tlt-menu-dot red"></span>
              <span class="tlt-menu-dot green"></span>
              <span class="tlt-menu-dot blue"></span>
              <span class="tlt-menu-dot yellow"></span>
            </span>
          </div>
          <h1 class="tlt-menu-title">THE LAST<br />THREAD</h1>
          <p class="tlt-menu-subtitle">A Handcrafted World of Yarn</p>

          <nav class="tlt-menu-nav" aria-label="Primary actions">
            <button type="button" class="tlt-btn tlt-btn-primary" data-action="continue">
              <span>Continue</span>
              <span class="tlt-btn-sub">Resume journey</span>
            </button>
            <button type="button" class="tlt-btn tlt-btn-primary" data-action="play">
              <span data-role="play-label">Play</span>
              <svg class="tlt-btn-stitch-icon" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button type="button" class="tlt-btn" data-action="open-settings">
              <span>Settings</span>
              <span class="tlt-btn-sub">Graphics &amp; Sound</span>
            </button>
            <button type="button" class="tlt-btn" data-action="open-controls">
              <span>Controls</span>
              <span class="tlt-btn-sub">Keys &amp; Touch</span>
            </button>
            <button type="button" class="tlt-btn" data-action="open-credits">
              <span>Credits</span>
              <span class="tlt-btn-sub">Atelier notes</span>
            </button>
          </nav>
        </div>

        <footer class="tlt-menu-footer">
          <div class="tlt-menu-badge">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 8v4h4l5 4V4L7 8H3zm11.5 2a3.5 3.5 0 0 0-1.5-2.9v5.8A3.5 3.5 0 0 0 14.5 10zm2.5 0a6 6 0 0 0-2.5-4.9v1.9a4.3 4.3 0 0 1 0 6v1.9A6 6 0 0 0 17 10z" fill="currentColor"/>
            </svg>
            <span>Best experienced with sound on • Desktop &amp; Touch</span>
          </div>
        </footer>
      </section>

      <!-- 3. MINIMALIST IN-GAME HUD -->
      <section class="tlt-hud" data-role="hud" aria-label="Game HUD">
        <div class="tlt-hud-tl">
          <div class="tlt-medallion" data-role="medallion" title="Restored Threads">
            <svg class="tlt-medallion-svg" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(245,236,220,0.28)" stroke-width="1.2" stroke-dasharray="3 3" />
              <path d="M32 14 L32 50 M14 32 L50 32" stroke="rgba(245,236,220,0.2)" stroke-width="1.1" stroke-dasharray="2 2.5" />
              <circle cx="32" cy="32" r="4" fill="rgba(245,236,220,0.2)" stroke="rgba(245,236,220,0.42)" stroke-width="1" />
              <circle class="tlt-spool-node is-dormant red" data-spool="red" cx="32" cy="13" r="6.2" stroke-width="1.6" />
              <circle class="tlt-spool-node is-dormant green" data-spool="green" cx="51" cy="32" r="6.2" stroke-width="1.6" />
              <circle class="tlt-spool-node is-dormant blue" data-spool="blue" cx="32" cy="51" r="6.2" stroke-width="1.6" />
              <circle class="tlt-spool-node is-dormant yellow" data-spool="yellow" cx="13" cy="32" r="6.2" stroke-width="1.6" />
            </svg>
          </div>
          <div class="tlt-skein-pill" data-role="skein-pill" title="Golden Skeins">
            <span class="tlt-skein-star" aria-hidden="true">✦</span>
            <span data-role="skein-count">0 / 12</span>
          </div>
        </div>

        <div class="tlt-biome-banner" data-role="biome-banner" aria-live="polite">
          <div class="tlt-biome-rule"><span class="tlt-biome-knot"></span></div>
          <div class="tlt-biome-primary" data-role="biome-primary">Colorless Valley</div>
          <div class="tlt-biome-secondary" data-role="biome-secondary">Бесцветная долина</div>
          <div class="tlt-biome-rule"><span class="tlt-biome-knot"></span></div>
        </div>

        <div class="tlt-hud-tr">
          <div class="tlt-fps-badge" data-role="fps-badge">
            <span data-role="fps-value">60</span>
            <span>FPS</span>
          </div>
          <button type="button" class="tlt-pause-icon-btn" data-action="pause-icon" aria-label="Pause (Esc)" title="Pause (Esc)">
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <rect x="4" y="3" width="3.2" height="12" rx="1.4" fill="currentColor" />
              <rect x="10.8" y="3" width="3.2" height="12" rx="1.4" fill="currentColor" />
            </svg>
          </button>
        </div>

        <div class="tlt-reticle" data-role="reticle" aria-hidden="true"></div>

        <div class="tlt-hud-bc">
          <div class="tlt-toast" data-role="toast" aria-live="polite"></div>
          <div class="tlt-prompt-pill" data-role="prompt-pill">
            <div class="tlt-prompt-key-wrap">
              <svg class="tlt-weave-ring" viewBox="0 0 42 42" aria-hidden="true">
                <circle class="tlt-weave-ring-bg" cx="21" cy="21" r="18" />
                <circle class="tlt-weave-ring-fg" data-role="weave-ring-fg" cx="21" cy="21" r="18" />
              </svg>
              <span class="tlt-prompt-key" data-role="prompt-key">E</span>
            </div>
            <span class="tlt-prompt-text" data-role="prompt-text"></span>
          </div>
          <div class="tlt-pointer-hint" data-role="pointer-hint">
            Click to look around • Esc to pause
          </div>
        </div>
      </section>

      <!-- 4. PAUSE MENU -->
      <div class="tlt-modal-backdrop" data-modal="pause" role="dialog" aria-modal="true" aria-label="Pause Menu">
        <div class="tlt-felt-card tlt-modal tlt-modal-narrow">
          ${ss}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Paused</h2>
            <button type="button" class="tlt-close-btn" data-action="resume" aria-label="Resume game">×</button>
          </div>
          <div class="tlt-pause-stack">
            <button type="button" class="tlt-btn tlt-btn-primary tlt-btn-centered" data-action="resume">Resume</button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="open-settings">Settings</button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="open-controls">Controls</button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="ask-restart">New Game</button>
            <div class="tlt-confirm-box" data-role="confirm-reset">
              <p class="tlt-confirm-text">Begin a brand-new journey? Your current saved progress will be cleared.</p>
              <div class="tlt-confirm-actions">
                <button type="button" class="tlt-btn tlt-btn-danger tlt-btn-centered" data-action="confirm-restart">Start Fresh</button>
                <button type="button" class="tlt-btn tlt-btn-centered" data-action="cancel-restart">Cancel</button>
              </div>
            </div>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="main-menu">Return to Main Menu</button>
          </div>
        </div>
      </div>

      <!-- 5. SETTINGS MODAL -->
      <div class="tlt-modal-backdrop" data-modal="settings" role="dialog" aria-modal="true" aria-label="Settings">
        <div class="tlt-felt-card tlt-modal tlt-modal-settings">
          ${ss}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Settings</h2>
            <button type="button" class="tlt-close-btn" data-action="close-submodal" aria-label="Close settings">×</button>
          </div>
          <div class="tlt-modal-body">
            <div class="tlt-settings-grid">
              <div class="tlt-settings-group">
                <h3 class="tlt-group-heading">Graphics &amp; Wool Craft</h3>

                <div class="tlt-setting-row is-stacked">
                  <div class="tlt-setting-label-wrap">
                    <span class="tlt-setting-label">Graphics Preset</span>
                    <span class="tlt-setting-desc">Adjusts wool density, shadows, resolution &amp; bloom</span>
                  </div>
                  <div class="tlt-segmented" role="group" aria-label="Graphics Preset">
                    <button type="button" class="tlt-seg-btn" data-preset="low">Low</button>
                    <button type="button" class="tlt-seg-btn" data-preset="medium">Medium</button>
                    <button type="button" class="tlt-seg-btn" data-preset="high">High</button>
                    <button type="button" class="tlt-seg-btn" data-preset="ultra">Ultra</button>
                  </div>
                </div>

                <div class="tlt-setting-row is-stacked">
                  <div class="tlt-setting-label-wrap">
                    <label class="tlt-setting-label" for="tlt-microfiber">Microfiber Density</label>
                    <span class="tlt-setting-desc">Wool sheen halo &amp; grass tuft lushness</span>
                  </div>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-microfiber" class="tlt-slider" type="range" min="0.25" max="1.5" step="0.05" />
                    <span class="tlt-setting-value" data-val="microfiber">100%</span>
                  </div>
                </div>

                <div class="tlt-setting-row is-stacked">
                  <span class="tlt-setting-label">Shadow Quality</span>
                  <div class="tlt-segmented" role="group" aria-label="Shadow Quality">
                    <button type="button" class="tlt-seg-btn" data-shadow="off">Off</button>
                    <button type="button" class="tlt-seg-btn" data-shadow="low">Low</button>
                    <button type="button" class="tlt-seg-btn" data-shadow="medium">Medium</button>
                    <button type="button" class="tlt-seg-btn" data-shadow="high">High</button>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <div class="tlt-setting-label-wrap">
                    <span class="tlt-setting-label">Post-Processing</span>
                    <span class="tlt-setting-desc">Warm bloom &amp; color grading</span>
                  </div>
                  <button type="button" class="tlt-toggle" role="switch" aria-checked="true" data-toggle="postProcessing" aria-label="Post-Processing"></button>
                </div>
              </div>

              <div class="tlt-settings-group">
                <h3 class="tlt-group-heading">Sound &amp; Controls</h3>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-master-vol">Master Volume</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-master-vol" class="tlt-slider" type="range" min="0" max="1" step="0.01" />
                    <span class="tlt-setting-value" data-val="masterVolume">80%</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-music-vol">Music Volume</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-music-vol" class="tlt-slider" type="range" min="0" max="1" step="0.01" />
                    <span class="tlt-setting-value" data-val="musicVolume">70%</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-sfx-vol">Sound Effects</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-sfx-vol" class="tlt-slider" type="range" min="0" max="1" step="0.01" />
                    <span class="tlt-setting-value" data-val="sfxVolume">85%</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-sensitivity">Mouse Sensitivity</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-sensitivity" class="tlt-slider" type="range" min="0.25" max="2.5" step="0.05" />
                    <span class="tlt-setting-value" data-val="mouseSensitivity">1.00×</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <div class="tlt-setting-label-wrap">
                    <span class="tlt-setting-label">Show FPS Counter</span>
                    <span class="tlt-setting-desc">Subtle top-right badge</span>
                  </div>
                  <button type="button" class="tlt-toggle" role="switch" aria-checked="false" data-toggle="showFps" aria-label="Show FPS Counter"></button>
                </div>

                <div class="tlt-setting-row">
                  <span class="tlt-setting-label">Display</span>
                  <button type="button" class="tlt-inline-btn" data-action="fullscreen">Enter Fullscreen</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 6A. CONTROLS OVERLAY -->
      <div class="tlt-modal-backdrop" data-modal="controls" role="dialog" aria-modal="true" aria-label="Controls">
        <div class="tlt-felt-card tlt-modal tlt-modal-wide">
          ${ss}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Controls</h2>
            <button type="button" class="tlt-close-btn" data-action="close-submodal" aria-label="Close controls">×</button>
          </div>
          <div class="tlt-modal-body">
            <div class="tlt-controls-grid">
              <div class="tlt-control-item">
                <span class="tlt-control-action">Move Stitch</span>
                <span class="tlt-keycap">W A S D</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Look Around</span>
                <span class="tlt-keycap">Mouse</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Jump / Launch Swing</span>
                <span class="tlt-keycap">Space</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Sprint</span>
                <span class="tlt-keycap">Shift</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Stitch / Unravel</span>
                <span class="tlt-keycap">E</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Grapple Thread</span>
                <span class="tlt-keycap">LMB</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Release Grapple</span>
                <span class="tlt-keycap">RMB</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Pause / Menu</span>
                <span class="tlt-keycap">Esc</span>
              </div>
            </div>
            <p class="tlt-controls-note">
              Touch screens automatically reveal a translucent left thumbstick, swipe-to-look area, and tactile buttons for Jump, Sprint, Stitch, and Grapple.
            </p>
          </div>
        </div>
      </div>

      <!-- 6B. CREDITS OVERLAY -->
      <div class="tlt-modal-backdrop" data-modal="credits" role="dialog" aria-modal="true" aria-label="Credits">
        <div class="tlt-felt-card tlt-modal">
          ${ss}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Credits</h2>
            <button type="button" class="tlt-close-btn" data-action="close-submodal" aria-label="Close credits">×</button>
          </div>
          <div class="tlt-modal-body tlt-credits-content">
            <p class="tlt-credits-lead">
              A quiet love letter to handcrafted worlds — spun from procedural wool shaders, Verlet yarn ribbons, and adaptive acoustic harmonies.
            </p>
            <div class="tlt-credits-list">
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">World &amp; Craft Direction</span>
                <span class="tlt-credit-name">The Last Thread Atelier</span>
              </div>
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">Textile Shaders &amp; Fibers</span>
                <span class="tlt-credit-name">Procedural Three.js WebGL2</span>
              </div>
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">Generative Soundscape</span>
                <span class="tlt-credit-name">Adaptive Web Audio Engine</span>
              </div>
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">Artistic Inspiration</span>
                <span class="tlt-credit-name">Unravel • Yoshi's Woolly World • Journey</span>
              </div>
            </div>
            <p class="tlt-credits-foot">Every thread woven in real time inside your browser.</p>
          </div>
        </div>
      </div>

      <!-- 7. CINEMATIC LETTERBOX & FINALE -->
      <div class="tlt-letterbox-bar top" data-role="letterbox-top" aria-hidden="true"></div>
      <div class="tlt-letterbox-bar bottom" data-role="letterbox-bottom" aria-hidden="true"></div>
      <div class="tlt-finale-caption" data-role="finale-caption" aria-live="polite"></div>

      <section class="tlt-finale-card" data-role="finale-card" aria-label="Finale Title Card">
        <div class="tlt-finale-inner">
          ${ss}
          <h1 class="tlt-finale-title">THE LAST THREAD</h1>
          <div class="tlt-finale-divider" aria-hidden="true">
            <span class="tlt-finale-knot"></span>
          </div>
          <p class="tlt-finale-quote">Every world begins with a single thread.</p>
          <div class="tlt-finale-actions">
            <button type="button" class="tlt-btn tlt-btn-primary tlt-btn-centered" data-action="continue-exploring">
              Continue Exploring
            </button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="main-menu">
              Main Menu
            </button>
          </div>
        </div>
      </section>

      <!-- 8. TOUCH / MOBILE CONTROLS -->
      <div class="tlt-touch-layer" data-role="touch-layer" aria-label="Touch Controls">
        <div class="tlt-touch-look-zone" data-role="touch-look"></div>
        <div class="tlt-joystick-base" data-role="joystick-base">
          <div class="tlt-joystick-knob" data-role="joystick-knob"></div>
        </div>
        <div class="tlt-touch-buttons">
          <button type="button" class="tlt-touch-btn" data-touch="sprint">Sprint</button>
          <button type="button" class="tlt-touch-btn" data-touch="grapple">Grapple</button>
          <button type="button" class="tlt-touch-btn" data-touch="interact">Stitch</button>
          <button type="button" class="tlt-touch-btn" data-touch="jump">Jump</button>
        </div>
      </div>
    `;const t=e=>this.container.querySelector(e);this.loadingEl=t('[data-role="loading"]'),this.loadingFillEl=t('[data-role="loading-fill"]'),this.loadingStageEl=t('[data-role="loading-stage"]'),this.loadingPctEl=t('[data-role="loading-pct"]'),this.menuEl=t('[data-role="menu"]'),this.menuContinueBtn=t('[data-action="continue"]'),this.menuPlayBtn=t('[data-action="play"]'),this.menuPlayLabelEl=t('[data-role="play-label"]'),this.hudEl=t('[data-role="hud"]'),this.medallionEl=t('[data-role="medallion"]'),this.spoolNodes={red:t('[data-spool="red"]'),green:t('[data-spool="green"]'),blue:t('[data-spool="blue"]'),yellow:t('[data-spool="yellow"]')},this.skeinPillEl=t('[data-role="skein-pill"]'),this.skeinCountEl=t('[data-role="skein-count"]'),this.biomeBannerEl=t('[data-role="biome-banner"]'),this.biomePrimaryEl=t('[data-role="biome-primary"]'),this.biomeSecondaryEl=t('[data-role="biome-secondary"]'),this.fpsBadgeEl=t('[data-role="fps-badge"]'),this.fpsValueEl=t('[data-role="fps-value"]'),this.reticleEl=t('[data-role="reticle"]'),this.promptPillEl=t('[data-role="prompt-pill"]'),this.promptKeyEl=t('[data-role="prompt-key"]'),this.promptTextEl=t('[data-role="prompt-text"]'),this.weaveRingFgEl=t('[data-role="weave-ring-fg"]'),this.toastEl=t('[data-role="toast"]'),this.pointerHintEl=t('[data-role="pointer-hint"]'),this.pauseBackdropEl=t('[data-modal="pause"]'),this.confirmResetBoxEl=t('[data-role="confirm-reset"]'),this.settingsBackdropEl=t('[data-modal="settings"]'),this.presetButtons={low:t('[data-preset="low"]'),medium:t('[data-preset="medium"]'),high:t('[data-preset="high"]'),ultra:t('[data-preset="ultra"]')},this.shadowButtons={off:t('[data-shadow="off"]'),low:t('[data-shadow="low"]'),medium:t('[data-shadow="medium"]'),high:t('[data-shadow="high"]')},this.microfiberSlider=t("#tlt-microfiber"),this.microfiberValEl=t('[data-val="microfiber"]'),this.postProcToggle=t('[data-toggle="postProcessing"]'),this.masterVolSlider=t("#tlt-master-vol"),this.masterVolValEl=t('[data-val="masterVolume"]'),this.musicVolSlider=t("#tlt-music-vol"),this.musicVolValEl=t('[data-val="musicVolume"]'),this.sfxVolSlider=t("#tlt-sfx-vol"),this.sfxVolValEl=t('[data-val="sfxVolume"]'),this.sensSlider=t("#tlt-sensitivity"),this.sensValEl=t('[data-val="mouseSensitivity"]'),this.showFpsToggle=t('[data-toggle="showFps"]'),this.fullscreenBtn=t('[data-action="fullscreen"]'),this.controlsBackdropEl=t('[data-modal="controls"]'),this.creditsBackdropEl=t('[data-modal="credits"]'),this.letterboxTopEl=t('[data-role="letterbox-top"]'),this.letterboxBottomEl=t('[data-role="letterbox-bottom"]'),this.finaleCaptionEl=t('[data-role="finale-caption"]'),this.finaleCardEl=t('[data-role="finale-card"]'),this.touchLayerEl=t('[data-role="touch-layer"]'),this.joystickBaseEl=t('[data-role="joystick-base"]'),this.joystickKnobEl=t('[data-role="joystick-knob"]'),this.touchLookZoneEl=t('[data-role="touch-look"]'),this.wireActions(),this.wireTouchControls()}wireActions(){this.menuContinueBtn.addEventListener("click",()=>this.callbacks.onContinue()),this.menuPlayBtn.addEventListener("click",()=>this.callbacks.onPlay()),this.container.querySelectorAll('[data-action="open-settings"]').forEach(t=>{t.addEventListener("click",()=>this.setSubModal("settings"))}),this.container.querySelectorAll('[data-action="open-controls"]').forEach(t=>{t.addEventListener("click",()=>this.setSubModal("controls"))}),this.container.querySelectorAll('[data-action="open-credits"]').forEach(t=>{t.addEventListener("click",()=>this.setSubModal("credits"))}),this.container.querySelectorAll('[data-action="close-submodal"]').forEach(t=>{t.addEventListener("click",()=>this.setSubModal("none"))}),[this.settingsBackdropEl,this.controlsBackdropEl,this.creditsBackdropEl].forEach(t=>{t.addEventListener("click",e=>{e.target===t&&this.setSubModal("none")})}),this.container.querySelector('[data-action="pause-icon"]')?.addEventListener("click",t=>{t.stopPropagation(),this.callbacks.onPauseRequest?this.callbacks.onPauseRequest():window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:!0}))}),this.container.querySelectorAll('[data-action="resume"]').forEach(t=>{t.addEventListener("click",()=>this.callbacks.onResume())}),this.container.querySelector('[data-action="ask-restart"]')?.addEventListener("click",()=>{this.confirmResetBoxEl.classList.toggle("is-open")}),this.container.querySelector('[data-action="cancel-restart"]')?.addEventListener("click",()=>{this.confirmResetBoxEl.classList.remove("is-open")}),this.container.querySelector('[data-action="confirm-restart"]')?.addEventListener("click",()=>{this.confirmResetBoxEl.classList.remove("is-open"),this.callbacks.onRestart()}),this.container.querySelectorAll('[data-action="main-menu"]').forEach(t=>{t.addEventListener("click",()=>{this.confirmResetBoxEl.classList.remove("is-open"),this.setSubModal("none"),this.callbacks.onMainMenu()})}),this.container.querySelector('[data-action="continue-exploring"]')?.addEventListener("click",()=>{this.callbacks.onContinueExploring?this.callbacks.onContinueExploring():this.callbacks.onResume()}),["low","medium","high","ultra"].forEach(t=>{this.presetButtons[t].addEventListener("click",()=>this.applyPreset(t))}),["off","low","medium","high"].forEach(t=>{this.shadowButtons[t].addEventListener("click",()=>{this.settings.shadowQuality=t,this.emitSettingsChange()})}),this.microfiberSlider.addEventListener("input",()=>{this.settings.microfiberDensity=parseFloat(this.microfiberSlider.value),this.emitSettingsChange()}),this.postProcToggle.addEventListener("click",()=>{this.settings.postProcessing=!this.settings.postProcessing,this.emitSettingsChange()}),this.masterVolSlider.addEventListener("input",()=>{this.settings.masterVolume=parseFloat(this.masterVolSlider.value),this.emitSettingsChange()}),this.musicVolSlider.addEventListener("input",()=>{this.settings.musicVolume=parseFloat(this.musicVolSlider.value),this.emitSettingsChange()}),this.sfxVolSlider.addEventListener("input",()=>{this.settings.sfxVolume=parseFloat(this.sfxVolSlider.value),this.emitSettingsChange()}),this.sensSlider.addEventListener("input",()=>{this.settings.mouseSensitivity=parseFloat(this.sensSlider.value),this.emitSettingsChange()}),this.showFpsToggle.addEventListener("click",()=>{this.settings.showFps=!this.settings.showFps,this.emitSettingsChange()}),this.fullscreenBtn.addEventListener("click",()=>{this.toggleFullscreen()})}}const bt=new p,vo=new p,Ci=new p,xi=new p,cr=new p;function os(){return new Promise(a=>requestAnimationFrame(()=>a()))}class hr{engine;saveSystem;audio;ui;settings;colorWaveState=xn();world;stitchModel;cameraCtrl;player;mechanics;finale;mode="loading";loadingProgress=0;loadingStage="Preparing wool threads...";playtimeSec=0;autoSaveTimer=0;elapsed=0;lastTimestamp=0;rafId=0;ready=!1;disposed=!1;constructor(){const t=document.getElementById("game-canvas"),e=document.getElementById("ui-root");if(!t||!e)throw new Error("Missing #game-canvas or #ui-root mount elements in index.html");this.saveSystem=new ha,this.settings=this.saveSystem.loadSettings(),this.engine=new na(t),this.engine.applySettings(this.settings),this.audio=new $a(this.settings),this.ui=new lr(e,this.settings,this.saveSystem.hasSave(),{onPlay:()=>this.startNewGame(),onContinue:()=>this.continueSavedGame(),onResume:()=>this.resumeGame(),onRestart:()=>this.startNewGame(),onMainMenu:()=>this.returnToMainMenu(),onSettingsChange:s=>this.applySettings(s),onTouchInput:s=>this.handleTouchInput(s),onContinueExploring:()=>this.continueAfterFinale(),onPauseRequest:()=>this.pauseGame()}),this.pushLoadingHUD(.03,"Warming studio loom..."),window.addEventListener("keydown",this.handleGlobalKeyDown),t.addEventListener("click",this.handleCanvasClick),this.boot()}async boot(){try{await os();const t=await Yn((o,i)=>{this.pushLoadingHUD(.05+o*.72,i)},{maxAnisotropy:this.engine.getMaxAnisotropy()});this.pushLoadingHUD(.82,"Weaving 320m textile world..."),await os(),this.world=Fa(this.engine.scene,t);const e=this.world.root.getObjectByName("SunsetSkyDome");e&&(e.visible=!1);for(const o of this.world.stitchables)o.colorChannel&&this.colorWaveState.origins[o.colorChannel].copy(o.position);this.pushLoadingHUD(.9,"Knitting Stitch & yarn physics..."),await os(),this.stitchModel=new Ea(t,this.engine.scene),this.engine.scene.add(this.stitchModel.root),this.cameraCtrl=new Ga(this.engine.camera,this.engine.canvas),this.cameraCtrl.setSensitivity(this.settings.mouseSensitivity),this.cameraCtrl.setEnabled(!1),this.player=new Za(this.stitchModel,this.cameraCtrl,this.engine.scene,t,{onFootstep:(o,i)=>this.audio.playFootstep(o,i),onJump:()=>this.audio.playJump(),onLand:o=>this.audio.playLand(o),onGrappleLatch:()=>this.audio.playGrappleLatch(),onGrappleRelease:()=>this.audio.playGrappleRelease(),onInteractPress:()=>{this.mode==="playing"&&this.mechanics.handleInteractPress()},onPrimaryAction:()=>this.mode!=="playing"?!1:this.mechanics.handlePrimaryAction()});const s=this.world.spawnPosition;this.player.teleport(s.x,s.y,s.z,Math.PI),this.player.setControlEnabled(!1),this.pushLoadingHUD(.96,"Tuning yarn acoustics & stories..."),await os(),this.audio.setWaterfallPosition(this.world.waterfallPosition),this.mechanics=new sr(this.engine.scene,this.world,this.player,this.stitchModel,this.cameraCtrl,this.audio,this.colorWaveState,{onSaveRequested:()=>this.persistSave(),onToast:o=>this.ui.showToast(o,3200),onColorRestored:o=>{this.persistSave()},onFinaleTriggered:()=>this.startFinale(),onCutsceneDof:o=>this.engine.setCutsceneDof(o)}),this.finale=new ar(this.engine.scene,this.world,this.player,this.stitchModel,this.cameraCtrl,this.audio,this.colorWaveState,{onCutsceneDof:o=>this.engine.setCutsceneDof(o),onComplete:()=>{this.persistSave()}}),Yo(this.engine.lighting.getSunDirection(),this.engine.lighting.sunLight.color),Oo(this.engine.lighting.fog),No({fogColor:this.engine.lighting.getFogColor(),sunFogColor:this.engine.lighting.getSunFogColor(),mistColor:"#dde3ee",mistHeight:this.engine.lighting.getMistHeight(),mistDensity:.78,aerialDensity:this.engine.lighting.fog.density}),Ho(.016,this.colorWaveState,this.settings.microfiberDensity,this.world.spawnPosition),this.cameraCtrl.setMenuMode(!0,s.clone(),this.world.greatTreePosition.clone()),this.engine.setCutsceneDof(.24,.56,.5),this.pushLoadingHUD(1,"Ready"),await os(),this.ready=!0,this.mode="menu",this.exposeDebugAPI(),this.lastTimestamp=performance.now(),this.updateFrame(.016),this.rafId=requestAnimationFrame(this.loop)}catch(t){console.error("THE LAST THREAD boot failed:",t),this.pushLoadingHUD(0,"Failed to initialize WebGL2 textile engine.")}}pushLoadingHUD(t,e){this.loadingProgress=B.clamp(t,0,1),this.loadingStage=e,this.ui.updateHUD({mode:"loading",biome:"valley",biomeTitle:yo.valley.display,promptText:"",promptKey:"",unlockedColors:{...this.colorWaveState.unlocked},skeinsCollected:0,skeinsTotal:12,fps:this.engine.getFps(),isStitching:!1,stitchProgress:0,grappleAvailable:!1,isSwinging:!1,canUnravel:!1,loadingProgress:this.loadingProgress,loadingStage:this.loadingStage,finaleCaption:"",hasSave:this.saveSystem.hasSave()})}applySettings(t){this.settings={...t},this.saveSystem.saveSettings(this.settings),this.engine.applySettings(this.settings),this.audio.applySettings(this.settings),this.ui.setSettings(this.settings),this.cameraCtrl&&this.cameraCtrl.setSensitivity(this.settings.mouseSensitivity)}handleTouchInput(t){!this.ready||this.mode!=="playing"||(this.player.setTouchInput(t),(t.lookDeltaX!==0||t.lookDeltaY!==0)&&this.cameraCtrl.applyLookDelta(t.lookDeltaX,t.lookDeltaY),t.interact&&this.mechanics.handleInteractPress(),t.grapple&&(this.player.isSwinging()?this.player.releaseGrapple(!0):this.player.tryGrapple()))}startNewGame(){if(!this.ready)return;this.audio.unlock(),this.audio.playUiClick(),this.finale.stop(!0),this.mechanics.resetAll(),this.saveSystem.clearSave(),this.ui.setHasSave(!1),this.playtimeSec=0,this.autoSaveTimer=0;const t=this.world.spawnPosition;this.player.teleport(t.x,t.y,t.z,Math.PI),this.cameraCtrl.setMenuMode(!1),this.cameraCtrl.releaseCinematic(0),this.cameraCtrl.setAngles(0,.26),this.cameraCtrl.snapToTarget(this.player.getPosition(bt)),this.cameraCtrl.setEnabled(!0),this.player.setControlEnabled(!0),this.engine.setCutsceneDof(0),this.mode="playing"}continueSavedGame(){if(!this.ready)return;const t=this.saveSystem.loadSave();if(!t){this.startNewGame();return}this.audio.unlock(),this.audio.playUiClick(),this.finale.stop(!0),this.mechanics.resetAll(),this.mechanics.applySaveData(t),this.playtimeSec=t.playtimeSec,this.autoSaveTimer=0;const[e,s,o]=t.playerPos,i=Math.max(s,this.world.terrain.getHeightAt(e,o)+.15);this.player.teleport(e,i,o,0),this.cameraCtrl.setMenuMode(!1),this.cameraCtrl.releaseCinematic(0),this.cameraCtrl.setAngles(0,.26),this.cameraCtrl.snapToTarget(this.player.getPosition(bt)),this.cameraCtrl.setEnabled(!0),this.player.setControlEnabled(!0),this.engine.setCutsceneDof(0),this.mode="playing",this.ui.showToast("Journey resumed",2200)}pauseGame(){this.ready&&(this.mode!=="playing"&&this.mode!=="cutscene"||(this.audio.playUiClick(),this.mode="paused",this.player.setControlEnabled(!1),this.cameraCtrl.setEnabled(!1),this.cameraCtrl.exitPointerLock(),this.persistSave()))}resumeGame(){!this.ready||this.mode!=="paused"||(this.audio.unlock(),this.audio.playUiClick(),this.mode=this.mechanics.isCutsceneActive()?"cutscene":"playing",this.player.setControlEnabled(this.mode==="playing"),this.cameraCtrl.setEnabled(!0))}returnToMainMenu(){if(!this.ready)return;this.audio.playUiClick(),(this.mode==="playing"||this.mode==="paused")&&this.persistSave(),this.finale.stop(!0),this.mechanics.cancelActiveWeaving(),this.engine.setCutsceneDof(0),this.player.setControlEnabled(!1),this.cameraCtrl.setEnabled(!1),this.cameraCtrl.exitPointerLock(),this.cameraCtrl.releaseCinematic(0);const t=this.world.spawnPosition;this.player.teleport(t.x,t.y,t.z,Math.PI),this.cameraCtrl.setMenuMode(!0,t.clone(),this.world.greatTreePosition.clone()),this.engine.setCutsceneDof(.24,.56,.5),this.ui.setHasSave(this.saveSystem.hasSave()),this.mode="menu"}startFinale(){!this.ready||this.mode==="finale"||(this.audio.unlock(),this.cameraCtrl.exitPointerLock(),this.cameraCtrl.setMenuMode(!1),this.cameraCtrl.setEnabled(!1),this.player.setControlEnabled(!1),this.mode="finale",this.finale.start())}continueAfterFinale(){if(!this.ready)return;this.audio.playUiClick(),this.finale.stop(!0),this.engine.setCutsceneDof(0);const t=this.world.finaleAltarPosition;this.player.teleport(t.x,t.y+.15,t.z+5,0),this.cameraCtrl.releaseCinematic(0),this.cameraCtrl.setAngles(0,.28),this.cameraCtrl.snapToTarget(this.player.getPosition(bt)),this.cameraCtrl.setEnabled(!0),this.player.setControlEnabled(!0),this.mode="playing",this.ui.showToast("The world glows in full color",3e3)}persistSave(){if(!this.ready)return;this.player.getPosition(bt);const t=this.mechanics.createSaveData(bt,this.playtimeSec);this.saveSystem.saveGame(t),this.ui.setHasSave(!0)}handleGlobalKeyDown=t=>{if(t.code==="Escape"){if(this.ui.isSubModalOpen()){this.ui.closeSettings();return}this.mode==="playing"?(t.preventDefault(),this.pauseGame()):this.mode==="paused"&&(t.preventDefault(),this.resumeGame())}};handleCanvasClick=()=>{this.audio.unlock(),this.mode==="playing"&&!this.ui.isSubModalOpen()&&this.cameraCtrl.requestPointerLock()};loop=t=>{if(this.disposed)return;const e=(t-this.lastTimestamp)/1e3;this.lastTimestamp=t;const s=B.clamp(e,.001,.066);this.updateFrame(s),this.rafId=requestAnimationFrame(this.loop)};updateFrame(t){this.engine.recordFrameDelta(t);const e=this.mode==="paused",s=e?0:t;if(this.elapsed+=s,this.mode==="playing"&&(this.playtimeSec+=s,this.autoSaveTimer+=s,this.autoSaveTimer>=25&&(this.autoSaveTimer=0,this.persistSave())),this.mode==="finale")this.finale.update(s),this.player.getPosition(bt),this.player.getVelocity(vo);else{const f=this.mode==="playing";e||(this.mechanics.update(s,f),this.mode==="playing"&&this.mechanics.isCutsceneActive()?(this.mode="cutscene",this.player.setControlEnabled(!1)):this.mode==="cutscene"&&!this.mechanics.isCutsceneActive()&&(this.mode="playing",this.player.setControlEnabled(!0)),(this.mode==="playing"||this.mode==="cutscene"||this.mode==="menu")&&this.player.update(s,this.world.terrain,this.world.colliders,this.world.grapplePoints)),this.player.getPosition(bt),this.player.getVelocity(vo),e||this.cameraCtrl.update(s,bt,vo,this.world.terrain,this.world.colliders,{isRunning:this.player.isRunning(),isSwinging:this.player.isSwinging(),isStitching:this.mechanics.getInteractionState().isStitching})}const o=this.world.terrain.getBiomeAt(bt.x,bt.z);Ho(s,this.colorWaveState,this.settings.microfiberDensity,bt);const i=this.mode==="finale"||this.mode==="menu"?this.engine.camera.position:bt;this.engine.lighting.update(s,i,this.engine.camera.position,this.colorWaveState,this.elapsed),Yo(this.engine.lighting.getSunDirection(),this.engine.lighting.sunLight.color),Oo(this.engine.lighting.fog),No({fogColor:this.engine.lighting.getFogColor(),sunFogColor:this.engine.lighting.getSunFogColor(),mistHeight:this.engine.lighting.getMistHeight(),aerialDensity:this.engine.lighting.fog.density}),e||this.world.update(s,this.elapsed,bt,this.colorWaveState,this.settings.graphicsPreset,this.settings.microfiberDensity),this.engine.camera.getWorldDirection(Ci),this.audio.update(t,bt,Ci,o,e),this.engine.render();const n=this.mechanics.getInteractionState(),r=this.player.getAvailableGrapplePoint(),l=this.player.isSwinging();let c=n.promptKey,h=n.promptText;!h&&this.mode==="playing"&&(l?(c="SPACE / RMB",h="Launch or Release Thread"):r&&(c="LMB",h=r.label?`Grapple ${r.label}`:"Grapple Yarn Button"));const u={mode:this.mode,biome:o,biomeTitle:yo[o].display,promptText:h,promptKey:c,unlockedColors:{...this.colorWaveState.unlocked},skeinsCollected:n.skeinsCollected,skeinsTotal:n.skeinsTotal,fps:this.engine.getFps(),isStitching:n.isStitching,stitchProgress:n.stitchProgress,grappleAvailable:r!==null,isSwinging:l,canUnravel:n.canUnravel,loadingProgress:1,loadingStage:"Ready",finaleCaption:this.mode==="finale"?this.finale.getCaption():"",finaleEnded:this.mode==="finale"&&this.finale.isEnded(),hasSave:this.saveSystem.hasSave()};this.ui.updateHUD(u)}exposeDebugAPI(){const t={getState:()=>{this.player.getPosition(bt);const e=this.world.terrain.getBiomeAt(bt.x,bt.z);return{mode:this.mode,biome:e,playerPos:[Number(bt.x.toFixed(2)),Number(bt.y.toFixed(2)),Number(bt.z.toFixed(2))],unlockedColors:{...this.colorWaveState.unlocked},restoredIds:this.world.stitchables.filter(s=>s.restored).map(s=>s.id),unraveledIds:this.world.unravelPuzzles.filter(s=>s.unraveled).map(s=>s.id),collectedIds:this.world.skeins.filter(s=>s.collected).map(s=>s.id),skeinsCollected:this.world.skeins.filter(s=>s.collected).length,skeinsTotal:this.world.skeins.length,preset:this.settings.graphicsPreset,fps:this.engine.getFps(),stitchables:this.world.stitchables.map(s=>({id:s.id,label:s.label,restored:s.restored,pos:[Number(s.position.x.toFixed(2)),Number(s.position.y.toFixed(2)),Number(s.position.z.toFixed(2))]})),grapplePoints:this.world.grapplePoints.map(s=>({id:s.id,pos:[Number(s.position.x.toFixed(2)),Number(s.position.y.toFixed(2)),Number(s.position.z.toFixed(2))]})),unravelPuzzles:this.world.unravelPuzzles.map(s=>({id:s.id,unraveled:s.unraveled,pos:[Number(s.position.x.toFixed(2)),Number(s.position.y.toFixed(2)),Number(s.position.z.toFixed(2))]}))}},setPreset:e=>{const s=Zs[e];s&&this.applySettings({...this.settings,graphicsPreset:e,shadowQuality:s.shadowQuality,postProcessing:s.postProcessing,microfiberDensity:s.microfiberDensity})},setSettings:e=>{this.applySettings({...this.settings,...e})},teleport:(e,s,o)=>{const i=this.world.terrain.getHeightAt(e,o),n=Number.isFinite(s)?Math.max(s,i+.05):i+.2;this.cameraCtrl.releaseCinematic(0),this.player.teleport(e,n,o),this.cameraCtrl.snapToTarget(this.player.getPosition(bt))},lookAt:(e,s,o)=>{this.cameraCtrl.releaseCinematic(0),this.cameraCtrl.lookAtWorldPoint(xi.set(e,s,o)),this.cameraCtrl.snapToTarget(this.player.getPosition(bt))},setCameraPose:(e,s)=>{this.cameraCtrl.setMenuMode(!1),this.cameraCtrl.setCameraPose(xi.set(e[0],e[1],e[2]),cr.set(s[0],s[1],s[2]))},releaseCamera:()=>{this.cameraCtrl.releaseCinematic(0),this.cameraCtrl.snapToTarget(this.player.getPosition(bt))},unlockColor:e=>{Pe.includes(e)&&this.mechanics.unlockColor(e,!1,!0)},unlockAllColors:()=>{this.mechanics.unlockAllColors(!0)},stitchNearest:()=>this.mechanics.stitchNearest(),stitchById:(e,s=!0)=>this.mechanics.stitchById(e,s),unravelById:(e,s=!0)=>this.mechanics.unravelById(e,s),triggerFinale:()=>{this.mechanics.unlockAllColors(!0),this.startFinale()},setFinaleTime:e=>{this.mode!=="finale"&&(this.mechanics.unlockAllColors(!0),this.startFinale()),this.finale.setTime(e)},startGame:(e=!1)=>{e&&this.saveSystem.hasSave()?this.continueSavedGame():this.startNewGame()},openSettings:()=>{this.ui.openSettings()},closeSettings:()=>{this.ui.closeSettings()},getFps:()=>this.engine.getFps()};window.__TLT__=t}dispose(){this.disposed||(this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("keydown",this.handleGlobalKeyDown),this.engine.canvas.removeEventListener("click",this.handleCanvasClick),this.finale?.dispose(),this.mechanics?.dispose(),this.player?.dispose(),this.stitchModel?.dispose(),this.cameraCtrl?.dispose(),this.audio.dispose(),this.ui.dispose(),this.engine.dispose())}}new hr;
