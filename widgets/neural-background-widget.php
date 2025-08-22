<?php

class Neural_Background_Widget extends \Elementor\Widget_Base {
    
    public function get_name() {
        return 'neural_background';
    }
    
    public function get_title() {
        return __('Neural Background', 'neural-background-elementor');
    }
    
    public function get_icon() {
        return 'eicon-animation';
    }
    

     public function get_categories() {
       
        return ['neural-effects', 'general'];
    }
    
    public function get_script_depends() {
        return ['neural-background-script'];
    }
    
    public function get_style_depends() {
        return ['neural-background-style'];
    }
    
    protected function _register_controls() {
        // Content Tab Start
        $this->start_controls_section(
            'section_content',
            [
                'label' => __('Neural Background Settings', 'neural-background-elementor'),
                'tab' => \Elementor\Controls_Manager::TAB_CONTENT,
            ]
        );
        
        $this->add_control(
            'node_count',
            [
                'label' => __('Number of Nodes', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::NUMBER,
                'min' => 50,
                'max' => 200,
                'step' => 10,
                'default' => 120,
            ]
        );
        
        $this->add_control(
            'connection_distance',
            [
                'label' => __('Connection Distance', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::SLIDER,
                'size_units' => ['px'],
                'range' => [
                    'px' => [
                        'min' => 50,
                        'max' => 200,
                        'step' => 5,
                    ],
                ],
                'default' => [
                    'unit' => 'px',
                    'size' => 100,
                ],
            ]
        );
        
        $this->add_control(
            'attraction_radius',
            [
                'label' => __('Mouse Attraction Radius', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::SLIDER,
                'size_units' => ['px'],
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
            ]
        );
        
        $this->add_control(
            'ripple_max_radius',
            [
                'label' => __('Ripple Max Radius', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::SLIDER,
                'size_units' => ['px'],
                'range' => [
                    'px' => [
                        'min' => 40,
                        'max' => 150,
                        'step' => 5,
                    ],
                ],
                'default' => [
                    'unit' => 'px',
                    'size' => 80,
                ],
            ]
        );
        
        $this->end_controls_section();
        
        // Style Tab Start
        $this->start_controls_section(
            'section_style',
            [
                'label' => __('Visual Style', 'neural-background-elementor'),
                'tab' => \Elementor\Controls_Manager::TAB_STYLE,
            ]
        );
        
        $this->add_control(
            'node_color',
            [
                'label' => __('Node Color', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#0096ff',
            ]
        );
        
        $this->add_control(
            'connection_color',
            [
                'label' => __('Connection Color', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#647882',
            ]
        );
        
        $this->add_control(
            'ripple_color',
            [
                'label' => __('Ripple Color', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#00b4ff',
            ]
        );
        
        $this->add_control(
            'background_opacity',
            [
                'label' => __('Background Opacity', 'neural-background-elementor'),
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
            ]
        );
        
        $this->add_responsive_control(
            'height',
            [
                'label' => __('Height', 'neural-background-elementor'),
                'type' => \Elementor\Controls_Manager::SLIDER,
                'size_units' => ['px', 'vh', '%'],
                'range' => [
                    'px' => [
                        'min' => 200,
                        'max' => 1000,
                    ],
                    'vh' => [
                        'min' => 10,
                        'max' => 100,
                    ],
                    '%' => [
                        'min' => 10,
                        'max' => 100,
                    ],
                ],
                'default' => [
                    'unit' => 'vh',
                    'size' => 100,
                ],
                'selectors' => [
                    '{{WRAPPER}} .neural-background-container' => 'height: {{SIZE}}{{UNIT}};',
                ],
            ]
        );
        
        $this->end_controls_section();
    }
    
    protected function render() {
        $settings = $this->get_settings_for_display();
        
        $this->add_render_attribute('wrapper', 'class', 'neural-background-container');
        $this->add_render_attribute('wrapper', 'data-node-count', $settings['node_count']);
        $this->add_render_attribute('wrapper', 'data-connection-distance', $settings['connection_distance']['size']);
        $this->add_render_attribute('wrapper', 'data-attraction-radius', $settings['attraction_radius']['size']);
        $this->add_render_attribute('wrapper', 'data-ripple-max-radius', $settings['ripple_max_radius']['size']);
        $this->add_render_attribute('wrapper', 'data-node-color', $settings['node_color']);
        $this->add_render_attribute('wrapper', 'data-connection-color', $settings['connection_color']);
        $this->add_render_attribute('wrapper', 'data-ripple-color', $settings['ripple_color']);
        $this->add_render_attribute('wrapper', 'data-background-opacity', $settings['background_opacity']['size']);
        
        ?>
        <div <?php echo $this->get_render_attribute_string('wrapper'); ?>>
            <canvas class="neural-canvas"></canvas>
        </div>
        <?php
    }
}