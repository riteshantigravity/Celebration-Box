const now = () => new Date();

function isExpired(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < now();
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function createInsight(data) {
  return {
    action: 'goto',
    ...data,
  };
}

export function buildAdminInsights({
  products = [],
  coupons = [],
  festivals = [],
  orders = [],
  customizerOptions = [],
  customers = [],
}) {
  const insights = [];

  coupons.forEach((c) => {
    if (c.expiry_date && isExpired(c.expiry_date)) {
      insights.push(
        createInsight({
          id: `coupon-expired-${c.id}`,
          severity: 'high',
          tab: 'coupons',
          title: `Delete expired coupon: ${c.code}`,
          description: `Expired on ${new Date(c.expiry_date).toLocaleDateString()}.`,
          actionLabel: 'Delete/replace coupon',
          entityType: 'coupon',
          entityId: c.id,
          action: 'delete_coupon',
        })
      );
    } else if (c.expiry_date) {
      const days = daysUntil(c.expiry_date);
      if (days !== null && days >= 0 && days <= 7) {
        insights.push(
          createInsight({
            id: `coupon-soon-${c.id}`,
            severity: 'medium',
            tab: 'coupons',
            title: `Coupon ${c.code} expires in ${days} day(s)`,
            description: 'Create a replacement promo before it lapses.',
            actionLabel: 'Review this coupon',
            entityType: 'coupon',
            entityId: c.id,
          })
        );
      }
    }
  });

  festivals.forEach((f) => {
    const end = new Date(f.end_date);
    if (end < now()) {
      insights.push(
        createInsight({
          id: `festival-ended-${f.id}`,
          severity: 'high',
          tab: 'festivals',
          title: `Campaign ended: ${f.name}`,
          description: 'Deactivate/update/delete this campaign.',
          actionLabel: 'Open this campaign',
          entityType: 'festival',
          entityId: f.id,
        })
      );
    } else {
      const days = daysUntil(f.end_date);
      if (days !== null && days >= 0 && days <= 14) {
        insights.push(
          createInsight({
            id: `festival-ending-${f.id}`,
            severity: 'medium',
            tab: 'festivals',
            title: `${f.name} ends in ${days} day(s)`,
            description: 'Prepare next campaign or extend dates.',
            actionLabel: 'Update this campaign',
            entityType: 'festival',
            entityId: f.id,
          })
        );
      }
    }
    if (!f.banner_image_url) {
      insights.push(
        createInsight({
          id: `festival-banner-${f.id}`,
          severity: 'low',
          tab: 'festivals',
          title: `Add banner image: ${f.name}`,
          description: 'Visual campaigns perform better.',
          actionLabel: 'Edit campaign media',
          entityType: 'festival',
          entityId: f.id,
        })
      );
    }
  });

  products.forEach((p) => {
    if (p.stock === 0) {
      insights.push(
        createInsight({
          id: `stock-out-${p.id}`,
          severity: 'high',
          tab: 'products',
          title: `Out of stock: ${p.name}`,
          description: 'Restock or delete/hide this item.',
          actionLabel: 'Open product editor',
          entityType: 'product',
          entityId: p.id,
          action: 'edit_product',
        })
      );
    } else if (p.stock <= 5) {
      insights.push(
        createInsight({
          id: `stock-low-${p.id}`,
          severity: 'medium',
          tab: 'products',
          title: `Low stock (${p.stock}): ${p.name}`,
          description: 'Update inventory before demand spike.',
          actionLabel: 'Edit this product',
          entityType: 'product',
          entityId: p.id,
          action: 'edit_product',
        })
      );
    }
    if (!p.image_url) {
      insights.push(
        createInsight({
          id: `no-image-${p.id}`,
          severity: 'low',
          tab: 'products',
          title: `Missing image: ${p.name}`,
          description: 'Add image to improve conversion.',
          actionLabel: 'Edit this product',
          entityType: 'product',
          entityId: p.id,
          action: 'edit_product',
        })
      );
    }
  });

  const pendingShip = orders.filter((o) => !['delivered', 'cancelled'].includes(o.shipping_status));
  pendingShip.slice(0, 5).forEach((o) => {
    insights.push(
      createInsight({
        id: `ship-${o.id}`,
        severity: 'medium',
        tab: 'orders',
        title: `Shipment update pending: ${o.order_number}`,
        description: `Recipient: ${o.recipient_name || 'Unknown'}`,
        actionLabel: 'Open this order',
        entityType: 'order',
        entityId: o.id,
        action: 'edit_order',
      })
    );
  });

  const unpaid = orders.filter((o) => o.payment_status === 'pending' || o.payment_status === 'failed');
  unpaid.slice(0, 5).forEach((o) => {
    insights.push(
      createInsight({
        id: `pay-${o.id}`,
        severity: 'high',
        tab: 'orders',
        title: `Payment issue: ${o.order_number}`,
        description: `Status: ${o.payment_status}`,
        actionLabel: 'Review payment/order',
        entityType: 'order',
        entityId: o.id,
        action: 'edit_order',
      })
    );
  });

  customers
    .filter((c) => c.order_count === 0)
    .slice(0, 4)
    .forEach((c) => {
      insights.push(
        createInsight({
          id: `cust-new-${c.id}`,
          severity: 'low',
          tab: 'customers',
          title: `New customer, no orders: ${c.full_name}`,
          description: 'Consider welcome coupon outreach.',
          actionLabel: 'Open customer record',
          entityType: 'customer',
          entityId: c.id,
        })
      );
    });

  customers
    .filter((c) => c.total_spent >= 5000)
    .slice(0, 4)
    .forEach((c) => {
      insights.push(
        createInsight({
          id: `cust-vip-${c.id}`,
          severity: 'low',
          tab: 'customers',
          title: `High-value customer: ${c.full_name}`,
          description: `Lifetime value ₹${Math.round(c.total_spent).toLocaleString('en-IN')}`,
          actionLabel: 'Open customer record',
          entityType: 'customer',
          entityId: c.id,
        })
      );
    });

  if (customizerOptions.length < 4) {
    insights.push(
      createInsight({
        id: 'customizer-sparse',
        severity: 'low',
        tab: 'customizer',
        title: 'Add more customizer options',
        description: 'Expand insertions/items in box builder.',
        actionLabel: 'Open customizer manager',
      })
    );
  }

  if (products.length === 0) {
    insights.push(
      createInsight({
        id: 'no-products',
        severity: 'high',
        tab: 'products',
        title: 'No products in catalog',
        description: 'Insert your first hamper/add-on.',
        actionLabel: 'Create product',
        action: 'create_product',
      })
    );
  }

  const severityOrder = { high: 0, medium: 1, low: 2 };
  return insights
    .sort((a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9))
    .slice(0, 24);
}
