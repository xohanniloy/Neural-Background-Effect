<?php

if ( ! defined( 'ABSPATH' ) ) {
        exit; // Exit if accessed directly.
}

class Neural_Section_Extension {

        public function __construct() {
                add_action( 'elementor/element/section/section_layout/after_section_end', [ $this, 'add_neural_effects_controls' ], 10, 2 );
                add_action( 'elementor/frontend/section/before_render', [ $this, 'before_render' ], 10, 1 );
                add_action( 'elementor/frontend/after_enqueue_styles', [ $this, 'enqueue_section_styles' ] );
                add_action( 'elementor/frontend/after_register_scripts', [ $this, 'enqueue_section_scripts' ] );
        }

        public function add_neural_effects_controls( $element, $args ) {
                
                $element->start_controls_section(
                        'neural_effects_section',
                        [
                                'label' => esc_html__( 'Neural Effects', 'neural-background-elementor' ),
                                'tab' => \Elementor\Controls_Manager::TAB_STYLE,
                        ]
                );

                // Neural Background Toggle
                $element->add_control(
                        'enable_neural_background',
                        [
                                'label' => esc_html__( 'Enable Neural Background', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => '',
                        ]
                );

                // Neural Background Settings (only show when enabled)
                $element->add_control(
                        'neural_node_count',
                        [
                                'label' => esc_html__( 'Number of Nodes', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::NUMBER,
                                'min' => 50,
                                'max' => 200,
                                'step' => 10,
                                'default' => 120,
                                'condition' => [
                                        'enable_neural_background' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_node_color',
                        [
                                'label' => esc_html__( 'Node Color', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::COLOR,
                                'default' => '#0096ff',
                                'condition' => [
                                        'enable_neural_background' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_connection_color',
                        [
                                'label' => esc_html__( 'Connection Color', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::COLOR,
                                'default' => '#647882',
                                'condition' => [
                                        'enable_neural_background' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_attraction_radius',
                        [
                                'label' => esc_html__( 'Mouse Attraction Radius', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SLIDER,
                                'size_units' => [ 'px' ],
                                'range' => [
                                        'px' => [
                                                'min' => 80,
                                                'max' => 200,
                                                'step' => 5,
                                        ],
                                ],
                                'default' => [
                                        'unit' => 'px',
                                        'size' => 120,
                                ],
                                'condition' => [
                                        'enable_neural_background' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_background_opacity',
                        [
                                'label' => esc_html__( 'Background Opacity', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SLIDER,
                                'range' => [
                                        'px' => [
                                                'max' => 1,
                                                'min' => 0.1,
                                                'step' => 0.01,
                                        ],
                                ],
                                'default' => [
                                        'size' => 0.4,
                                ],
                                'condition' => [
                                        'enable_neural_background' => 'yes',
                                ],
                        ]
                );

                // Separator
                $element->add_control(
                        'neural_effects_separator',
                        [
                                'type' => \Elementor\Controls_Manager::DIVIDER,
                        ]
                );

                // CSS Animation Effects Toggle
                $element->add_control(
                        'enable_neural_animations',
                        [
                                'label' => esc_html__( 'Enable Neural Animations', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => '',
                        ]
                );

                // Animation Types (only show when animations enabled)
                $element->add_control(
                        'neural_slide_animation',
                        [
                                'label' => esc_html__( 'Slide Up Animation', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => 'yes',
                                'condition' => [
                                        'enable_neural_animations' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_hover_effects',
                        [
                                'label' => esc_html__( 'Hover Lift Effects', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => 'yes',
                                'condition' => [
                                        'enable_neural_animations' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_shimmer_effects',
                        [
                                'label' => esc_html__( 'Shimmer Effects', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => 'yes',
                                'condition' => [
                                        'enable_neural_animations' => 'yes',
                                ],
                        ]
                );

                $element->add_control(
                        'neural_bounce_effects',
                        [
                                'label' => esc_html__( 'Bounce Effects', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => 'yes',
                                'condition' => [
                                        'enable_neural_animations' => 'yes',
                                ],
                        ]
                );

                // Background Gradient Toggle
                $element->add_control(
                        'neural_gradient_separator',
                        [
                                'type' => \Elementor\Controls_Manager::DIVIDER,
                        ]
                );

                $element->add_control(
                        'enable_neural_gradient',
                        [
                                'label' => esc_html__( 'Enable Neural Gradient Background', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SWITCHER,
                                'label_on' => esc_html__( 'Yes', 'neural-background-elementor' ),
                                'label_off' => esc_html__( 'No', 'neural-background-elementor' ),
                                'return_value' => 'yes',
                                'default' => '',
                        ]
                );

                $element->add_control(
                        'neural_gradient_type',
                        [
                                'label' => esc_html__( 'Gradient Type', 'neural-background-elementor' ),
                                'type' => \Elementor\Controls_Manager::SELECT,
                                'default' => 'neural',
                                'options' => [
                                        'neural' => esc_html__( 'Neural Purple', 'neural-background-elementor' ),
                                        'electric' => esc_html__( 'Electric Blue-Green', 'neural-background-elementor' ),
                                        'dark' => esc_html__( 'Dark Neural', 'neural-background-elementor' ),
                                ],
                                'condition' => [
                                        'enable_neural_gradient' => 'yes',
                                ],
                        ]
                );

                $element->end_controls_section();
        }

        public function before_render( $element ) {
                $settings = $element->get_settings_for_display();
                
                // Add neural background
                if ( 'yes' === $settings['enable_neural_background'] ) {
                        $element->add_render_attribute( '_wrapper', 'class', 'neural-section-enabled' );
                        $element->add_render_attribute( '_wrapper', 'data-neural-nodes', $settings['neural_node_count'] );
                        $element->add_render_attribute( '_wrapper', 'data-neural-node-color', $settings['neural_node_color'] );
                        $element->add_render_attribute( '_wrapper', 'data-neural-connection-color', $settings['neural_connection_color'] );
                        $element->add_render_attribute( '_wrapper', 'data-neural-attraction', $settings['neural_attraction_radius']['size'] );
                        $element->add_render_attribute( '_wrapper', 'data-neural-opacity', $settings['neural_background_opacity']['size'] );
                }
                
                // Add animation classes
                if ( 'yes' === $settings['enable_neural_animations'] ) {
                        $element->add_render_attribute( '_wrapper', 'class', 'neural-animations-enabled' );
                        
                        if ( 'yes' === $settings['neural_slide_animation'] ) {
                                $element->add_render_attribute( '_wrapper', 'class', 'neural-slide-enabled' );
                        }
                        if ( 'yes' === $settings['neural_hover_effects'] ) {
                                $element->add_render_attribute( '_wrapper', 'class', 'neural-hover-enabled' );
                        }
                        if ( 'yes' === $settings['neural_shimmer_effects'] ) {
                                $element->add_render_attribute( '_wrapper', 'class', 'neural-shimmer-enabled' );
                        }
                        if ( 'yes' === $settings['neural_bounce_effects'] ) {
                                $element->add_render_attribute( '_wrapper', 'class', 'neural-bounce-enabled' );
                        }
                }
                
                // Add gradient background
                if ( 'yes' === $settings['enable_neural_gradient'] ) {
                        $gradient_type = $settings['neural_gradient_type'];
                        $element->add_render_attribute( '_wrapper', 'class', 'neural-gradient-enabled neural-gradient-' . $gradient_type );
                }
        }
        
        public function enqueue_section_styles() {
                wp_enqueue_style( 'neural-background-style' );
        }
        
        public function enqueue_section_scripts() {
                wp_enqueue_script( 'neural-background-script' );
        }
}

new Neural_Section_Extension();