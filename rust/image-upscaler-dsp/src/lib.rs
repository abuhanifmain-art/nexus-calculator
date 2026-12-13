use std::alloc::{alloc as rust_alloc, dealloc as rust_dealloc, Layout};
use std::f32::consts::PI;

#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    if len == 0 {
        return std::ptr::null_mut();
    }
    let layout = match Layout::from_size_align(len, 16) {
        Ok(l) => l,
        Err(_) => return std::ptr::null_mut(),
    };
    unsafe { rust_alloc(layout) }
}

#[no_mangle]
pub extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    if ptr.is_null() || len == 0 {
        return;
    }
    if let Ok(layout) = Layout::from_size_align(len, 16) {
        unsafe { rust_dealloc(ptr, layout) };
    }
}

#[inline]
fn clamp_u8(v: f32) -> u8 {
    if v <= 0.0 {
        0
    } else if v >= 255.0 {
        255
    } else {
        (v + 0.5) as u8
    }
}

#[inline]
fn sinc(x: f32) -> f32 {
    if x.abs() < 1e-6 {
        1.0
    } else {
        let px = PI * x;
        px.sin() / px
    }
}

#[inline]
fn lanczos3(x: f32) -> f32 {
    let ax = x.abs();
    if ax >= 3.0 {
        0.0
    } else {
        sinc(ax) * sinc(ax / 3.0)
    }
}

struct TapTable {
    starts: Vec<usize>,
    counts: Vec<usize>,
    offsets: Vec<usize>,
    weights: Vec<f32>,
}

fn build_lanczos3_table(src_len: usize, dst_len: usize) -> TapTable {
    let scale = dst_len as f32 / src_len as f32;
    let filter_scale = if scale < 1.0 { scale } else { 1.0 };
    let support = 3.0 / filter_scale;

    let mut starts = Vec::with_capacity(dst_len);
    let mut counts = Vec::with_capacity(dst_len);
    let mut offsets = Vec::with_capacity(dst_len);
    let mut weights = Vec::with_capacity(dst_len * ((support * 2.0) as usize + 3));

    for dst_i in 0..dst_len {
        let center = (dst_i as f32 + 0.5) / scale - 0.5;
        let left = (center - support).floor().max(0.0) as usize;
        let right = (center + support).ceil().min((src_len - 1) as f32) as usize;

        let offset = weights.len();
        let mut sum = 0.0f32;
        for src_i in left..=right {
            let w = lanczos3((src_i as f32 - center) * filter_scale);
            weights.push(w);
            sum += w;
        }
        let count = right - left + 1;
        if sum.abs() > 1e-6 {
            let inv = 1.0 / sum;
            for w in &mut weights[offset..offset + count] {
                *w *= inv;
            }
        } else if count > 0 {
            weights[offset] = 1.0;
        }

        starts.push(left);
        counts.push(count);
        offsets.push(offset);
    }

    TapTable {
        starts,
        counts,
        offsets,
        weights,
    }
}

/// High-precision 2-pass separable Lanczos-3 RGBA resampler using premultiplied alpha
/// to eliminate dark fringing around transparent PNG edges.
#[no_mangle]
pub extern "C" fn lanczos3_resize_rgba(
    src_ptr: *const u8,
    src_w: u32,
    src_h: u32,
    dst_ptr: *mut u8,
    dst_w: u32,
    dst_h: u32,
) {
    if src_ptr.is_null() || dst_ptr.is_null() || src_w == 0 || src_h == 0 || dst_w == 0 || dst_h == 0 {
        return;
    }
    let sw = src_w as usize;
    let sh = src_h as usize;
    let dw = dst_w as usize;
    let dh = dst_h as usize;

    let src = unsafe { std::slice::from_raw_parts(src_ptr, sw * sh * 4) };
    let dst = unsafe { std::slice::from_raw_parts_mut(dst_ptr, dw * dh * 4) };

    if sw == dw && sh == dh {
        dst.copy_from_slice(src);
        return;
    }

    let x_taps = build_lanczos3_table(sw, dw);
    let y_taps = build_lanczos3_table(sh, dh);

    // Intermediate premultiplied float buffer: dw * sh * 4
    let mut temp = vec![0.0f32; dw * sh * 4];

    // Pass 1: Horizontal
    for y in 0..sh {
        let src_row = y * sw * 4;
        let tmp_row = y * dw * 4;
        for x in 0..dw {
            let start = x_taps.starts[x];
            let count = x_taps.counts[x];
            let off = x_taps.offsets[x];
            let mut r = 0.0f32;
            let mut g = 0.0f32;
            let mut b = 0.0f32;
            let mut a = 0.0f32;

            for k in 0..count {
                let w = x_taps.weights[off + k];
                let idx = src_row + (start + k) * 4;
                let alpha = src[idx + 3] as f32 * (1.0 / 255.0);
                let wa = w * alpha;
                r += src[idx] as f32 * wa;
                g += src[idx + 1] as f32 * wa;
                b += src[idx + 2] as f32 * wa;
                a += wa;
            }

            let out = tmp_row + x * 4;
            temp[out] = r;
            temp[out + 1] = g;
            temp[out + 2] = b;
            temp[out + 3] = a;
        }
    }

    // Pass 2: Vertical
    for y in 0..dh {
        let start = y_taps.starts[y];
        let count = y_taps.counts[y];
        let off = y_taps.offsets[y];
        let dst_row = y * dw * 4;

        for x in 0..dw {
            let mut r = 0.0f32;
            let mut g = 0.0f32;
            let mut b = 0.0f32;
            let mut a = 0.0f32;

            for k in 0..count {
                let w = y_taps.weights[off + k];
                let idx = ((start + k) * dw + x) * 4;
                r += temp[idx] * w;
                g += temp[idx + 1] * w;
                b += temp[idx + 2] * w;
                a += temp[idx + 3] * w;
            }

            let out = dst_row + x * 4;
            let clamped_a = a.clamp(0.0, 1.0);
            if clamped_a > 1e-4 {
                let inv_a = 1.0 / clamped_a;
                dst[out] = clamp_u8(r * inv_a);
                dst[out + 1] = clamp_u8(g * inv_a);
                dst[out + 2] = clamp_u8(b * inv_a);
                dst[out + 3] = clamp_u8(clamped_a * 255.0);
            } else {
                dst[out] = 0;
                dst[out + 1] = 0;
                dst[out + 2] = 0;
                dst[out + 3] = 0;
            }
        }
    }
}

/// Fast separable 5-tap Gaussian blur [1, 4, 6, 4, 1]/16 on a single f32 plane
fn gaussian_blur_5(src: &[f32], w: usize, h: usize) -> Vec<f32> {
    let mut tmp = vec![0.0f32; w * h];
    let mut out = vec![0.0f32; w * h];
    let wm1 = (w - 1) as isize;
    let hm1 = (h - 1) as isize;

    for y in 0..h {
        let row = y * w;
        for x in 0..w {
            let xi = x as isize;
            let c0 = src[row + (xi - 2).clamp(0, wm1) as usize];
            let c1 = src[row + (xi - 1).clamp(0, wm1) as usize];
            let c2 = src[row + x];
            let c3 = src[row + (xi + 1).clamp(0, wm1) as usize];
            let c4 = src[row + (xi + 2).clamp(0, wm1) as usize];
            tmp[row + x] = (c0 + 4.0 * c1 + 6.0 * c2 + 4.0 * c3 + c4) * 0.0625;
        }
    }

    for y in 0..h {
        let yi = y as isize;
        let r0 = (yi - 2).clamp(0, hm1) as usize * w;
        let r1 = (yi - 1).clamp(0, hm1) as usize * w;
        let r2 = y * w;
        let r3 = (yi + 1).clamp(0, hm1) as usize * w;
        let r4 = (yi + 2).clamp(0, hm1) as usize * w;
        for x in 0..w {
            out[r2 + x] =
                (tmp[r0 + x] + 4.0 * tmp[r1 + x] + 6.0 * tmp[r2 + x] + 4.0 * tmp[r3 + x] + tmp[r4 + x]) * 0.0625;
        }
    }

    out
}

/// Edge-preserving 3x3/5x5 separable bilateral pass for fast denoising without blurring edges
fn bilateral_pass_plane(src: &[f32], w: usize, h: usize, sigma_r: f32, radius: isize) -> Vec<f32> {
    let inv_two_sr2 = -0.5 / (sigma_r * sigma_r).max(1.0);
    let mut tmp = vec![0.0f32; w * h];
    let mut out = vec![0.0f32; w * h];
    let wm1 = (w - 1) as isize;
    let hm1 = (h - 1) as isize;

    // Spatial weights for radius <= 2
    let spatial = [1.0f32, 0.78, 0.36];

    // Horizontal pass
    for y in 0..h {
        let row = y * w;
        for x in 0..w {
            let center = src[row + x];
            let mut sum = center;
            let mut wsum = 1.0f32;
            let xi = x as isize;

            for d in -radius..=radius {
                if d == 0 {
                    continue;
                }
                let nx = (xi + d).clamp(0, wm1) as usize;
                let v = src[row + nx];
                let diff = v - center;
                let wr = (diff * diff * inv_two_sr2).exp();
                let wt = spatial[d.unsigned_abs().min(2)] * wr;
                sum += v * wt;
                wsum += wt;
            }
            tmp[row + x] = sum / wsum;
        }
    }

    // Vertical pass
    for y in 0..h {
        let yi = y as isize;
        let row = y * w;
        for x in 0..w {
            let center = tmp[row + x];
            let mut sum = center;
            let mut wsum = 1.0f32;

            for d in -radius..=radius {
                if d == 0 {
                    continue;
                }
                let ny = (yi + d).clamp(0, hm1) as usize;
                let v = tmp[ny * w + x];
                let diff = v - center;
                let wr = (diff * diff * inv_two_sr2).exp();
                let wt = spatial[d.unsigned_abs().min(2)] * wr;
                sum += v * wt;
                wsum += wt;
            }
            out[row + x] = sum / wsum;
        }
    }

    out
}

/// Pro 3-stage Studio Enhancement in BT.709 YCbCr space:
/// 1. Edge-preserving bilateral luma + chroma denoising (removes JPEG artifacts/grain)
/// 2. Halo-guarded luminance-only unsharp mask (zero RGB color fringing)
/// 3. Gentle S-curve micro-contrast restoration
#[no_mangle]
pub extern "C" fn enhance_dsp_rgba(
    rgba_ptr: *mut u8,
    width: u32,
    height: u32,
    denoise_strength: f32,
    sharpen_strength: f32,
    contrast_boost: f32,
) {
    if rgba_ptr.is_null() || width < 3 || height < 3 {
        return;
    }
    let w = width as usize;
    let h = height as usize;
    let n = w * h;
    let rgba = unsafe { std::slice::from_raw_parts_mut(rgba_ptr, n * 4) };

    let mut y_plane = vec![0.0f32; n];
    let mut cb_plane = vec![0.0f32; n];
    let mut cr_plane = vec![0.0f32; n];

    // RGB -> BT.709 YCbCr
    for i in 0..n {
        let idx = i * 4;
        let r = rgba[idx] as f32;
        let g = rgba[idx + 1] as f32;
        let b = rgba[idx + 2] as f32;
        let y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        let cb = (b - y) * 0.5389;
        let cr = (r - y) * 0.6350;
        y_plane[i] = y;
        cb_plane[i] = cb;
        cr_plane[i] = cr;
    }

    // Stage 1: Bilateral edge-preserving denoise
    if denoise_strength > 0.02 {
        let ds = denoise_strength.clamp(0.0, 1.0);
        let luma_sigma = 6.0 + ds * 22.0;
        let chroma_sigma = 10.0 + ds * 34.0;
        let radius = if ds > 0.45 { 2 } else { 1 };
        y_plane = bilateral_pass_plane(&y_plane, w, h, luma_sigma, radius);
        cb_plane = bilateral_pass_plane(&cb_plane, w, h, chroma_sigma, 2);
        cr_plane = bilateral_pass_plane(&cr_plane, w, h, chroma_sigma, 2);
    }

    // Stage 2: Halo-guarded Luminance-Only Unsharp Mask
    if sharpen_strength > 0.02 {
        let ss = sharpen_strength.clamp(0.0, 2.0);
        let blurred = gaussian_blur_5(&y_plane, w, h);
        // Noise floor prevents amplifying flat-area grain
        let noise_floor = 1.5 + denoise_strength.clamp(0.0, 1.0) * 3.0;
        let max_delta = 38.0 + ss * 20.0;

        for i in 0..n {
            let detail = y_plane[i] - blurred[i];
            let abs_d = detail.abs();
            if abs_d > noise_floor {
                let coring = ((abs_d - noise_floor) / (abs_d + 2.0)).clamp(0.0, 1.0);
                let raw_boost = detail * ss * 1.15 * coring;
                // Smooth soft-clip to prevent white halo ringing on high-contrast edges
                let soft_boost = max_delta * (raw_boost / max_delta).tanh();
                y_plane[i] = (y_plane[i] + soft_boost).clamp(0.0, 255.0);
            }
        }
    }

    // Stage 3: Gentle S-curve micro-contrast
    if contrast_boost > 0.01 {
        let cb_amt = contrast_boost.clamp(0.0, 0.35);
        for yv in &mut y_plane {
            let norm = (*yv / 255.0).clamp(0.0, 1.0);
            let scurve = norm - cb_amt * (norm * (1.0 - norm) * (0.5 - norm) * 4.0);
            *yv = (scurve * 255.0).clamp(0.0, 255.0);
        }
    }

    // BT.709 YCbCr -> RGB (preserving original Alpha untouched)
    for i in 0..n {
        let idx = i * 4;
        let y = y_plane[i];
        let cb = cb_plane[i];
        let cr = cr_plane[i];

        let r = y + 1.5748 * cr;
        let g = y - 0.1873 * cb - 0.4681 * cr;
        let b = y + 1.8556 * cb;

        rgba[idx] = clamp_u8(r);
        rgba[idx + 1] = clamp_u8(g);
        rgba[idx + 2] = clamp_u8(b);
    }
}

/// Accumulate a neural super-resolution output tile with raised-cosine edge feathering
/// so overlapping tiles blend with mathematically zero seam artifacts.
#[no_mangle]
pub extern "C" fn blend_tile_rgb_f32(
    accum_ptr: *mut f32,
    weight_ptr: *mut f32,
    out_w: u32,
    out_h: u32,
    tile_rgb_ptr: *const f32,
    tile_w: u32,
    tile_h: u32,
    dst_x: u32,
    dst_y: u32,
    feather: u32,
    fade_left: u32,
    fade_right: u32,
    fade_top: u32,
    fade_bottom: u32,
) {
    if accum_ptr.is_null() || weight_ptr.is_null() || tile_rgb_ptr.is_null() {
        return;
    }
    let ow = out_w as usize;
    let oh = out_h as usize;
    let tw = tile_w as usize;
    let th = tile_h as usize;
    let dx = dst_x as usize;
    let dy = dst_y as usize;
    let f = (feather as usize).max(1);

    let accum = unsafe { std::slice::from_raw_parts_mut(accum_ptr, ow * oh * 3) };
    let weights = unsafe { std::slice::from_raw_parts_mut(weight_ptr, ow * oh) };
    // tile_rgb_ptr is NCHW planar [3, th, tw] normalized [0..1] directly from ONNX output!
    let plane_size = tw * th;
    let tile = unsafe { std::slice::from_raw_parts(tile_rgb_ptr, plane_size * 3) };

    let mut wx_lut = vec![1.0f32; tw];
    let mut wy_lut = vec![1.0f32; th];

    if fade_left != 0 {
        for x in 0..f.min(tw) {
            let t = (x as f32 + 0.5) / f as f32;
            wx_lut[x] *= 0.5 - 0.5 * (PI * t).cos();
        }
    }
    if fade_right != 0 {
        for k in 0..f.min(tw) {
            let x = tw - 1 - k;
            let t = (k as f32 + 0.5) / f as f32;
            wx_lut[x] *= 0.5 - 0.5 * (PI * t).cos();
        }
    }
    if fade_top != 0 {
        for y in 0..f.min(th) {
            let t = (y as f32 + 0.5) / f as f32;
            wy_lut[y] *= 0.5 - 0.5 * (PI * t).cos();
        }
    }
    if fade_bottom != 0 {
        for k in 0..f.min(th) {
            let y = th - 1 - k;
            let t = (k as f32 + 0.5) / f as f32;
            wy_lut[y] *= 0.5 - 0.5 * (PI * t).cos();
        }
    }

    for ty in 0..th {
        let oy = dy + ty;
        if oy >= oh {
            break;
        }
        let wy = wy_lut[ty];
        let tile_row = ty * tw;
        let out_row = oy * ow;

        for tx in 0..tw {
            let ox = dx + tx;
            if ox >= ow {
                break;
            }
            let w = (wx_lut[tx] * wy).max(1e-5);
            let t_idx = tile_row + tx;
            let r = tile[t_idx].clamp(0.0, 1.0) * 255.0;
            let g = tile[plane_size + t_idx].clamp(0.0, 1.0) * 255.0;
            let b = tile[plane_size * 2 + t_idx].clamp(0.0, 1.0) * 255.0;

            let p_idx = out_row + ox;
            let a_idx = p_idx * 3;
            accum[a_idx] += r * w;
            accum[a_idx + 1] += g * w;
            accum[a_idx + 2] += b * w;
            weights[p_idx] += w;
        }
    }
}

/// Finalize feathered neural tile accumulator into interleaved RGBA8 (preserving existing alpha channel)
#[no_mangle]
pub extern "C" fn finalize_tile_accum_rgba(
    accum_ptr: *const f32,
    weight_ptr: *const f32,
    out_rgba_ptr: *mut u8,
    pixel_count: u32,
) {
    if accum_ptr.is_null() || weight_ptr.is_null() || out_rgba_ptr.is_null() {
        return;
    }
    let n = pixel_count as usize;
    let accum = unsafe { std::slice::from_raw_parts(accum_ptr, n * 3) };
    let weights = unsafe { std::slice::from_raw_parts(weight_ptr, n) };
    let out = unsafe { std::slice::from_raw_parts_mut(out_rgba_ptr, n * 4) };

    for i in 0..n {
        let w = weights[i];
        let a_idx = i * 3;
        let o_idx = i * 4;
        if w > 1e-6 {
            let inv = 1.0 / w;
            out[o_idx] = clamp_u8(accum[a_idx] * inv);
            out[o_idx + 1] = clamp_u8(accum[a_idx + 1] * inv);
            out[o_idx + 2] = clamp_u8(accum[a_idx + 2] * inv);
        }
    }
}

/// Fast Immerkaer 3x3 Laplacian noise estimation score (0.0 = ultra-clean, 100.0 = heavily noisy)
#[no_mangle]
pub extern "C" fn estimate_noise_score(rgba_ptr: *const u8, width: u32, height: u32) -> f32 {
    if rgba_ptr.is_null() || width < 4 || height < 4 {
        return 0.0;
    }
    let w = width as usize;
    let h = height as usize;
    let rgba = unsafe { std::slice::from_raw_parts(rgba_ptr, w * h * 4) };

    let step_x = (w / 160).max(1);
    let step_y = (h / 160).max(1);
    let mut sum = 0.0f64;
    let mut count = 0u64;

    let luma = |px: usize, py: usize| -> f32 {
        let i = (py * w + px) * 4;
        0.2126 * rgba[i] as f32 + 0.7152 * rgba[i + 1] as f32 + 0.0722 * rgba[i + 2] as f32
    };

    let mut y = 1;
    while y + 1 < h {
        let mut x = 1;
        while x + 1 < w {
            // Immerkaer mask: [[1, -2, 1], [-2, 4, -2], [1, -2, 1]]
            let val = luma(x - 1, y - 1) - 2.0 * luma(x, y - 1) + luma(x + 1, y - 1)
                - 2.0 * luma(x - 1, y) + 4.0 * luma(x, y) - 2.0 * luma(x + 1, y)
                + luma(x - 1, y + 1) - 2.0 * luma(x, y + 1) + luma(x + 1, y + 1);
            sum += val.abs() as f64;
            count += 1;
            x += step_x;
        }
        y += step_y;
    }

    if count == 0 {
        return 0.0;
    }
    // Sigma estimate scaled cleanly to 0..100
    let sigma = (sum / count as f64) * (PI as f64 * 0.5).sqrt() / 6.0;
    (sigma as f32 * 4.5).clamp(0.0, 100.0)
}
