"use client";

// src/demos/cart-01/Demo.jsx

import { useEffect, useMemo, useRef, useState } from "react";
import { ShoppingCart, X, Plus, Minus, Trash2 } from "lucide-react";

import styles from "./Demo.module.css";
import PRODUCTS from "./data.json";

function Cart({ items, count, isOpen, onToggle, onClose, onIncrease, onDecrease, onRemove }) {
  const [previousCount, setPreviousCount] = useState(count);
  const [isCountUpdating, setIsCountUpdating] = useState(false);

  const updateTimeout = useRef(null);

  useEffect(() => {
    if (count > 0 && previousCount !== count) {
      setIsCountUpdating(true);

      clearTimeout(updateTimeout.current);

      updateTimeout.current = window.setTimeout(() => {
        setIsCountUpdating(false);
      }, 300);
    }

    setPreviousCount(count);

    return () => {
      clearTimeout(updateTimeout.current);
    };
  }, [count, previousCount]);

  useEffect(() => {
    return () => clearTimeout(updateTimeout.current);
  }, []);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const isVisible = count > 0;

  return (
    <div className={[styles.cart, isVisible ? styles.cartVisible : "", isOpen ? styles.cartOpen : ""].join(" ")}>
      <div
        className={styles.cartOverlay}
        onClick={onClose}
        aria-hidden='true'
      />

      <div className={styles.cartContent}>
        <div className={styles.cartLayout}>
          <div className={styles.cartHeader}>
            <h2>Your Cart</h2>
          </div>

          <div className={styles.cartBody}>
            <ul>
              {items.map((item) => (
                <li
                  key={item.id}
                  className={styles.cartProduct}
                >
                  <div className={styles.productDetails}>
                    <h3>{item.name}</h3>

                    <p className={styles.productQuantity}>Quantity: {item.quantity}</p>

                    <div className={styles.quantityControls}>
                      <button
                        type='button'
                        onClick={() => onDecrease(item.id)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus size={13} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type='button'
                        onClick={() => onIncrease(item.id)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus size={13} />
                      </button>

                      <button
                        type='button'
                        className={styles.removeButton}
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className={styles.productPrice}>₹{item.price * item.quantity}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.cartFooter}>
            <div className={styles.cartTotal}>
              <span>Total</span>
              <strong>₹{total}</strong>
            </div>
          </div>
        </div>
      </div>

      <button
        type='button'
        className={styles.cartTrigger}
        onClick={onToggle}
        aria-label={isOpen ? "Close cart" : `Open cart, ${count} items`}
        aria-expanded={isOpen}
      >
        <ShoppingCart className={styles.cartIcon} />
        <X className={styles.closeIcon} />

        <span className={[styles.cartCount, isCountUpdating ? styles.cartCountUpdate : ""].join(" ")}>
          <span className={styles.countOld}>{previousCount}</span>
          <span className={styles.countNew}>{count}</span>
        </span>
      </button>
    </div>
  );
}

export default function Cart01() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const addProduct = (product) => {
    setItems((currentItems) => {
      const existing = currentItems.find((item) => item.id === product.id);

      if (existing) {
        return currentItems.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  const increaseQuantity = (id) => {
    setItems((currentItems) => currentItems.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)));
  };

  const decreaseQuantity = (id) => {
    setItems((currentItems) => currentItems.map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item)).filter((item) => item.quantity > 0));
  };

  const removeProduct = (id) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  };

  const toggleCart = () => {
    setIsOpen((current) => !current);
  };

  const closeCart = () => {
    setIsOpen(false);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.demoHeader}>
        <span className={styles.eyebrow}>SHOP THE COLLECTION</span>
        <h2>Featured products</h2>
        <p>Add an item to try the animated cart.</p>
      </div>

      <div className={styles.productGrid}>
        {PRODUCTS.map((product) => {
          const cartItem = items.find((item) => item.id === product.id);

          return (
            <article
              className={styles.catalogProduct}
              key={product.id}
            >
              <div className={styles.catalogProductInfo}>
                <h3>{product.name}</h3>
                <span>₹{product.price}</span>
              </div>

              <button
                type='button'
                className={styles.addButton}
                onClick={() => addProduct(product)}
              >
                <Plus size={15} />
                {cartItem ? `Add another (${cartItem.quantity})` : "Add to cart"}
              </button>
            </article>
          );
        })}
      </div>

      <Cart
        items={items}
        count={count}
        isOpen={isOpen}
        onToggle={toggleCart}
        onClose={closeCart}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        onRemove={removeProduct}
      />
    </div>
  );
}
