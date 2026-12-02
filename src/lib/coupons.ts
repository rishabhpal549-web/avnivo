export function evaluateCouponDiscount(
  coupon: any,
  productId: string,
  subtotal: number,
  paymentMethod: string
): { valid: boolean; discountAmount: number; error?: string } {
  if (!coupon || !coupon.isActive) {
    return { valid: false, discountAmount: 0, error: "This offer or token code is currently inactive." };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discountAmount: 0, error: "This coupon/token code has expired." };
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discountAmount: 0, error: "This offer has reached its maximum usage limit." };
  }

  if (coupon.applicableProductId && coupon.applicableProductId !== productId) {
    return { valid: false, discountAmount: 0, error: "This coupon is not valid for the selected product." };
  }

  const minAmt = Number(coupon.minOrderAmount) || 0;
  if (subtotal < minAmt) {
    return {
      valid: false,
      discountAmount: 0,
      error: `Minimum order value of ₹${minAmt.toLocaleString("en-IN")} is required for this code.`,
    };
  }

  const pmFilter = (coupon.paymentMethodFilter || "ALL").toUpperCase();
  const chosenPm = (paymentMethod || "COD").toUpperCase();
  if (pmFilter !== "ALL" && pmFilter !== chosenPm) {
    const labelMap: Record<string, string> = {
      UPI: "UPI / Online payments",
      COD: "Cash on Delivery",
      CARD: "Credit/Debit Card payments",
    };
    return {
      valid: false,
      discountAmount: 0,
      error: `Code "${coupon.code}" is valid only on ${labelMap[pmFilter] || pmFilter}.`,
    };
  }

  let discount = 0;
  const val = Number(coupon.discountValue) || 0;
  if (coupon.discountType === "FIXED") {
    discount = val;
  } else {
    discount = Math.round((subtotal * val) / 100);
    if (coupon.maxDiscount && Number(coupon.maxDiscount) > 0) {
      discount = Math.min(discount, Number(coupon.maxDiscount));
    }
  }

  discount = Math.max(0, Math.min(discount, Math.floor(subtotal)));

  return { valid: true, discountAmount: discount };
}
